// RustFront Core - High-performance Rust frontend framework
//
// This crate provides the core reactive primitives and runtime for RustFront,
// a frontend framework that eliminates hydration overhead and provides
// fine-grained reactivity through compile-time optimizations.

pub mod reactive;
pub mod component;
pub mod runtime;
pub mod dom;
pub mod event;

// Re-exports
pub use reactive::{Signal, Memo, create_signal, create_memo, create_effect};
pub use component::{Component, ComponentId};
pub use runtime::Runtime;

use wasm_bindgen::prelude::*;

#[wasm_bindgen(start)]
pub fn initialize() {
    // Set panic hook for better error messages in console
    #[cfg(feature = "console_error_panic_hook")]
    console_error_panic_hook::set_once();

    // Initialize the global runtime
    runtime::initialize_runtime();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn signal_basic_functionality() {
        let (signal, set_signal) = create_signal(0);
        assert_eq!(signal.get(), 0);

        set_signal.set(42);
        assert_eq!(signal.get(), 42);
    }
}
