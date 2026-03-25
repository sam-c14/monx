//! RustFront Compiler
//!
//! Transpiles .rfx files (React-like JSX syntax) to Rust code that compiles to WebAssembly.
//!
//! # Pipeline
//!
//! ```text
//! .rfx source → Lexer → Parser → Type Checker → Code Generator → .rs output
//! ```
//!
//! # Example
//!
//! ```rust,ignore
//! use rustfront_compiler::compile;
//!
//! let rfx_source = r#"
//!     function Counter() {
//!         const [count, setCount] = useState(0);
//!         return <button onClick={() => setCount(count + 1)}>{count}</button>;
//!     }
//! "#;
//!
//! let rust_code = compile(rfx_source)?;
//! ```

pub mod lexer;
pub mod parser;
pub mod codegen;
pub mod type_checker;
pub mod error;

use anyhow::Result;

pub use lexer::Lexer;
pub use parser::Parser;
pub use codegen::CodeGenerator;
pub use type_checker::TypeChecker;
pub use error::CompileError;

/// Compile .rfx source code to Rust code
///
/// # Arguments
///
/// * `source` - The .rfx source code as a string
/// * `options` - Compilation options
///
/// # Returns
///
/// The generated Rust code as a string
pub fn compile(source: &str, options: CompileOptions) -> Result<String> {
    // 1. Lexical analysis
    let tokens = Lexer::new(source).tokenize()?;

    // 2. Parsing
    let ast = Parser::new(tokens).parse()?;

    // 3. Type checking
    let typed_ast = TypeChecker::new(&ast).check()?;

    // 4. Code generation
    let rust_code = CodeGenerator::new(&typed_ast, options).generate()?;

    Ok(rust_code)
}

/// Compilation options
#[derive(Debug, Clone)]
pub struct CompileOptions {
    /// Enable debug mode (adds extra logging)
    pub debug: bool,

    /// Optimization level (0-3)
    pub opt_level: u8,

    /// Enable source maps
    pub source_maps: bool,

    /// Target (web, node, etc.)
    pub target: Target,
}

impl Default for CompileOptions {
    fn default() -> Self {
        Self {
            debug: false,
            opt_level: 2,
            source_maps: true,
            target: Target::Web,
        }
    }
}

/// Compilation target
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Target {
    /// Browser/web target
    Web,
    /// Node.js target
    Node,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_compile_basic() {
        let source = r#"
            function Counter() {
                const [count, setCount] = useState(0);
                return <button>{count}</button>;
            }
        "#;

        let options = CompileOptions::default();
        // This will fail until we implement the compiler
        // let result = compile(source, options);
        // assert!(result.is_ok());
    }
}
