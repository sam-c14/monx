// Runtime initialization and management

use once_cell::sync::Lazy;
use std::sync::Mutex;

pub struct Runtime {
    initialized: bool,
}

static RUNTIME: Lazy<Mutex<Runtime>> = Lazy::new(|| {
    Mutex::new(Runtime {
        initialized: false,
    })
});

pub fn initialize_runtime() {
    let mut runtime = RUNTIME.lock().unwrap();
    if !runtime.initialized {
        runtime.initialized = true;

        #[cfg(target_arch = "wasm32")]
        {
            // Setup WASM-specific initialization
            web_sys::console::log_1(&"RustFront runtime initialized".into());
        }
    }
}

pub fn is_initialized() -> bool {
    RUNTIME.lock().unwrap().initialized
}
