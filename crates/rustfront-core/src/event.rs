// Event handling system

use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use web_sys::{Event, EventTarget};
use std::rc::Rc;

/// Event handler wrapper
pub struct EventHandler {
    closure: Rc<Closure<dyn Fn(Event)>>,
}

impl EventHandler {
    /// Create a new event handler
    pub fn new<F>(f: F) -> Self
    where
        F: Fn(Event) + 'static,
    {
        Self {
            closure: Rc::new(Closure::wrap(Box::new(f) as Box<dyn Fn(Event)>)),
        }
    }

    /// Attach this handler to a target
    pub fn attach(&self, target: &EventTarget, event_type: &str) -> Result<(), JsValue> {
        target.add_event_listener_with_callback(
            event_type,
            self.closure.as_ref().as_ref().unchecked_ref(),
        )
    }

    /// Detach this handler from a target
    pub fn detach(&self, target: &EventTarget, event_type: &str) -> Result<(), JsValue> {
        target.remove_event_listener_with_callback(
            event_type,
            self.closure.as_ref().as_ref().unchecked_ref(),
        )
    }
}

impl Clone for EventHandler {
    fn clone(&self) -> Self {
        Self {
            closure: self.closure.clone(),
        }
    }
}
