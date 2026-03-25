// Fine-grained reactive primitives
//
// This module implements the core reactivity system inspired by SolidJS
// but optimized for Rust and WASM. It provides:
// - Signals: reactive state containers
// - Memos: derived computations
// - Effects: side effects that run when dependencies change

use std::cell::RefCell;
use std::rc::Rc;
use std::collections::HashSet;

thread_local! {
    static REACTIVE_CONTEXT: RefCell<ReactiveContext> = RefCell::new(ReactiveContext::new());
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct EffectId(usize);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct SignalId(usize);

struct ReactiveContext {
    current_effect: Option<EffectId>,
    next_effect_id: usize,
    next_signal_id: usize,
    effects: Vec<Rc<dyn Fn()>>,
    pending_effects: HashSet<EffectId>,
}

impl ReactiveContext {
    fn new() -> Self {
        Self {
            current_effect: None,
            next_effect_id: 0,
            next_signal_id: 0,
            effects: Vec::new(),
            pending_effects: HashSet::new(),
        }
    }

    fn create_effect_id(&mut self) -> EffectId {
        let id = EffectId(self.next_effect_id);
        self.next_effect_id += 1;
        id
    }

    fn create_signal_id(&mut self) -> SignalId {
        let id = SignalId(self.next_signal_id);
        self.next_signal_id += 1;
        id
    }

    fn register_effect(&mut self, effect: Rc<dyn Fn()>) -> EffectId {
        let id = self.create_effect_id();
        if self.effects.len() <= id.0 {
            self.effects.resize_with(id.0 + 1, || Rc::new(|| {}));
        }
        self.effects[id.0] = effect;
        id
    }

    fn get_effect(&self, id: EffectId) -> Option<Rc<dyn Fn()>> {
        self.effects.get(id.0).cloned()
    }

    fn set_current_effect(&mut self, effect: Option<EffectId>) -> Option<EffectId> {
        let prev = self.current_effect;
        self.current_effect = effect;
        prev
    }

    fn schedule_effect(&mut self, id: EffectId) {
        self.pending_effects.insert(id);
    }

    fn flush_effects_ids(&mut self) -> Vec<EffectId> {
        let mut effects = Vec::new();
        while !self.pending_effects.is_empty() {
            effects.extend(self.pending_effects.drain());
        }
        effects
    }
}

/// A reactive value that tracks its subscribers
pub struct Signal<T> {
    value: Rc<RefCell<T>>,
    subscribers: Rc<RefCell<Vec<EffectId>>>,
    id: SignalId,
}

impl<T: Clone> Signal<T> {
    /// Get the current value and register the current effect as a subscriber
    pub fn get(&self) -> T {
        REACTIVE_CONTEXT.with(|ctx| {
            let ctx = ctx.borrow();
            if let Some(effect_id) = ctx.current_effect {
                self.subscribers.borrow_mut().push(effect_id);
            }
        });
        self.value.borrow().clone()
    }

    /// Get the current value without tracking
    pub fn get_untracked(&self) -> T {
        self.value.borrow().clone()
    }

    /// Update the value using a function
    pub fn update(&self, f: impl FnOnce(&mut T)) {
        f(&mut self.value.borrow_mut());
        self.notify();
    }

    /// Set a new value and notify subscribers
    pub fn set(&self, value: T) {
        *self.value.borrow_mut() = value;
        self.notify();
    }

    fn notify(&self) {
        // Schedule all subscriber effects
        let effect_ids = REACTIVE_CONTEXT.with(|ctx| {
            let mut ctx = ctx.borrow_mut();
            for &effect_id in self.subscribers.borrow().iter() {
                ctx.schedule_effect(effect_id);
            }
            ctx.flush_effects_ids()
        });

        // Run each effect without holding a borrow
        for effect_id in effect_ids {
            if let Some(effect_fn) = REACTIVE_CONTEXT.with(|ctx| ctx.borrow().get_effect(effect_id)) {
                let prev = REACTIVE_CONTEXT.with(|ctx| {
                    let mut ctx = ctx.borrow_mut();
                    ctx.set_current_effect(Some(effect_id))
                });

                effect_fn();

                REACTIVE_CONTEXT.with(|ctx| {
                    let mut ctx = ctx.borrow_mut();
                    ctx.current_effect = prev;
                });
            }
        }
    }
}

impl<T: Clone> Clone for Signal<T> {
    fn clone(&self) -> Self {
        Self {
            value: self.value.clone(),
            subscribers: self.subscribers.clone(),
            id: self.id,
        }
    }
}

/// A write handle for a signal
pub struct WriteSignal<T> {
    signal: Signal<T>,
}

impl<T: Clone> WriteSignal<T> {
    pub fn set(&self, value: T) {
        self.signal.set(value);
    }

    pub fn update(&self, f: impl FnOnce(&mut T)) {
        self.signal.update(f);
    }
}

impl<T: Clone> Clone for WriteSignal<T> {
    fn clone(&self) -> Self {
        Self {
            signal: self.signal.clone(),
        }
    }
}

/// Create a new signal with read and write handles
pub fn create_signal<T: Clone + 'static>(initial: T) -> (Signal<T>, WriteSignal<T>) {
    let id = REACTIVE_CONTEXT.with(|ctx| ctx.borrow_mut().create_signal_id());

    let signal = Signal {
        value: Rc::new(RefCell::new(initial)),
        subscribers: Rc::new(RefCell::new(Vec::new())),
        id,
    };

    let write = WriteSignal {
        signal: signal.clone(),
    };

    (signal, write)
}

/// A derived computation that memoizes its result
pub struct Memo<T> {
    signal: Signal<T>,
}

impl<T: Clone> Memo<T> {
    pub fn get(&self) -> T {
        self.signal.get()
    }
}

/// Create a memoized derived value
pub fn create_memo<T: Clone + 'static>(f: impl Fn() -> T + 'static) -> Memo<T> {
    let (signal, write) = create_signal(f());

    create_effect(move || {
        let value = f();
        write.set(value);
    });

    Memo { signal }
}

/// Create an effect that runs when its dependencies change
pub fn create_effect(f: impl Fn() + 'static) {
    // Step 1: Register the effect and get its ID
    let effect_id = REACTIVE_CONTEXT.with(|ctx| {
        let mut ctx = ctx.borrow_mut();
        ctx.register_effect(Rc::new(f))
    });

    // Step 2: Clone the effect function (Rc can be cloned without holding a borrow)
    let effect_fn = REACTIVE_CONTEXT.with(|ctx| {
        ctx.borrow().get_effect(effect_id)
    });

    if let Some(effect_fn) = effect_fn {
        // Step 3: Set current effect
        let prev = REACTIVE_CONTEXT.with(|ctx| {
            let mut ctx = ctx.borrow_mut();
            ctx.set_current_effect(Some(effect_id))
        });

        // Step 4: Run the effect WITHOUT holding any borrow
        effect_fn();

        // Step 5: Restore previous effect
        REACTIVE_CONTEXT.with(|ctx| {
            let mut ctx = ctx.borrow_mut();
            ctx.current_effect = prev;
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn signal_updates_effect() {
        let (count, set_count) = create_signal(0);
        let (result, set_result) = create_signal(0);

        create_effect({
            let count = count.clone();
            let set_result = set_result.clone();
            move || {
                set_result.set(count.get() * 2);
            }
        });

        assert_eq!(result.get(), 0);

        set_count.set(5);
        assert_eq!(result.get(), 10);

        set_count.set(10);
        assert_eq!(result.get(), 20);
    }

    #[test]
    fn memo_derives_value() {
        let (count, set_count) = create_signal(1);

        let doubled = create_memo({
            let count = count.clone();
            move || count.get() * 2
        });

        assert_eq!(doubled.get(), 2);

        set_count.set(5);
        assert_eq!(doubled.get(), 10);
    }
}
