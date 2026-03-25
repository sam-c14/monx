// This file is AUTO-GENERATED from Counter.rfx
// DO NOT EDIT - changes will be overwritten!
//
// Compilation: Counter.rfx → lib.rs → counter.wasm

use wasm_bindgen::prelude::*;
use rustfront_core::{create_signal, create_effect};
use web_sys::{console, Document, window};

#[wasm_bindgen]
pub fn start() {
    // Set up panic hook for better error messages
    console_error_panic_hook::set_once();

    console::log_1(&"RustFront Counter initializing...".into());

    // Mount the Counter component
    if let Err(e) = mount_counter() {
        console::error_1(&format!("Failed to mount: {:?}", e).into());
    }
}

fn mount_counter() -> Result<(), JsValue> {
    let document = get_document()?;
    let app = document.get_element_by_id("app")
        .ok_or_else(|| JsValue::from_str("App element not found"))?;

    // Clear existing content
    app.set_inner_html("");

    // Create reactive state (from useState<i32>(0))
    let (count, set_count) = create_signal(0i32);

    // Create container
    let container = document.create_element("div")?;
    container.set_class_name("counter");

    // Create h1
    let h1 = document.create_element("h1")?;
    h1.set_text_content(Some("RustFront Counter"));
    container.append_child(&h1)?;

    // Create controls div
    let controls = document.create_element("div")?;
    controls.set_class_name("controls");

    // Create decrement button
    let btn_dec = document.create_element("button")?;
    btn_dec.set_text_content(Some("-"));

    // Attach decrement handler
    {
        let set_count = set_count.clone();
        let closure = Closure::wrap(Box::new(move |_: web_sys::Event| {
            set_count.update(|n| *n -= 1);
            console::log_1(&"Decremented (Rust code executed!)".into());
        }) as Box<dyn FnMut(_)>);

        btn_dec.add_event_listener_with_callback("click", closure.as_ref().unchecked_ref())?;
        closure.forget(); // Keep alive
    }

    // Create count span
    let span = document.create_element("span")?;
    span.set_class_name("count");

    // Set up reactive effect for count display
    {
        let span = span.clone();
        let count = count.clone();
        create_effect(move || {
            span.set_text_content(Some(&count.get().to_string()));
            console::log_1(&format!("Count updated to: {} (Fine-grained reactivity!)", count.get()).into());
        });
    }

    // Create increment button
    let btn_inc = document.create_element("button")?;
    btn_inc.set_text_content(Some("+"));

    // Attach increment handler
    {
        let set_count = set_count.clone();
        let closure = Closure::wrap(Box::new(move |_: web_sys::Event| {
            set_count.update(|n| *n += 1);
            console::log_1(&"Incremented (Rust code executed!)".into());
        }) as Box<dyn FnMut(_)>);

        btn_inc.add_event_listener_with_callback("click", closure.as_ref().unchecked_ref())?;
        closure.forget();
    }

    // Append buttons to controls
    controls.append_child(&btn_dec)?;
    controls.append_child(&span)?;
    controls.append_child(&btn_inc)?;
    container.append_child(&controls)?;

    // Create info paragraph
    let info = document.create_element("p")?;
    info.set_class_name("info");

    // Set up reactive effect for info text
    {
        let info = info.clone();
        let count = count.clone();
        create_effect(move || {
            let text = format!("Compiled from .rfx → Rust → WASM ({} clicks)", count.get());
            info.set_text_content(Some(&text));
        });
    }

    container.append_child(&info)?;

    // Mount to DOM
    app.append_child(&container)?;

    console::log_1(&"✅ Counter mounted successfully!".into());
    console::log_1(&"🦀 Running pure Rust code compiled to WASM!".into());
    console::log_1(&"⚡ Zero JavaScript runtime - native performance!".into());

    Ok(())
}

fn get_document() -> Result<Document, JsValue> {
    window()
        .ok_or_else(|| JsValue::from_str("No window"))?
        .document()
        .ok_or_else(|| JsValue::from_str("No document"))
}
