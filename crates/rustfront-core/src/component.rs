// Component system
//
// Defines the Component trait and related types for building UI components

use crate::dom::DomNode;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct ComponentId(pub usize);

/// Trait for all components in RustFront
pub trait Component {
    /// Render the component to a virtual representation
    fn render(&self) -> DomNode;

    /// Mount the component to a parent element
    fn mount(&self, parent: &web_sys::Element);

    /// Unmount and cleanup the component
    fn unmount(&self);

    /// Get the component's unique ID
    fn id(&self) -> ComponentId;
}

/// Props trait for type-safe component properties
pub trait Props: Clone {}

impl Props for () {}
