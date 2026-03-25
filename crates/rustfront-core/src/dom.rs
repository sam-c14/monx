// DOM manipulation and virtual node representation

use web_sys::{Document, Element, Node, window};

/// Virtual representation of a DOM node
#[derive(Clone)]
pub enum DomNode {
    Element {
        tag: String,
        attributes: Vec<(String, String)>,
        children: Vec<DomNode>,
    },
    Text(String),
}

impl DomNode {
    /// Create a new element node
    pub fn element(tag: impl Into<String>) -> Self {
        DomNode::Element {
            tag: tag.into(),
            attributes: Vec::new(),
            children: Vec::new(),
        }
    }

    /// Create a new text node
    pub fn text(content: impl Into<String>) -> Self {
        DomNode::Text(content.into())
    }

    /// Add an attribute to an element node
    pub fn attr(mut self, key: impl Into<String>, value: impl Into<String>) -> Self {
        if let DomNode::Element { ref mut attributes, .. } = self {
            attributes.push((key.into(), value.into()));
        }
        self
    }

    /// Add a child to an element node
    pub fn child(mut self, child: DomNode) -> Self {
        if let DomNode::Element { ref mut children, .. } = self {
            children.push(child);
        }
        self
    }

    /// Mount this virtual node to a real DOM element
    pub fn mount_to(&self, parent: &Element) -> Result<Node, String> {
        let document = get_document()?;

        match self {
            DomNode::Element { tag, attributes, children } => {
                let element = document
                    .create_element(tag)
                    .map_err(|_| "Failed to create element")?;

                // Set attributes
                for (key, value) in attributes {
                    element
                        .set_attribute(key, value)
                        .map_err(|_| "Failed to set attribute")?;
                }

                // Mount children
                for child in children {
                    let child_node = child.mount_to(&element)?;
                    element
                        .append_child(&child_node)
                        .map_err(|_| "Failed to append child")?;
                }

                parent
                    .append_child(&element)
                    .map_err(|_| "Failed to append to parent")?;

                Ok(element.into())
            }
            DomNode::Text(content) => {
                let text_node = document.create_element("span")
                    .map_err(|_| "Failed to create text span")?;
                text_node.set_text_content(Some(content));
                parent
                    .append_child(&text_node)
                    .map_err(|_| "Failed to append text node")?;
                Ok(text_node.into())
            }
        }
    }
}

/// Get the document object
pub fn get_document() -> Result<Document, String> {
    window()
        .ok_or("No window found")?
        .document()
        .ok_or("No document found".to_string())
}

/// Get an element by ID
pub fn get_element_by_id(id: &str) -> Result<Element, String> {
    get_document()?
        .get_element_by_id(id)
        .ok_or_else(|| format!("Element with id '{}' not found", id))
}
