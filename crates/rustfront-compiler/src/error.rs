//! Compiler error types

use thiserror::Error;

#[derive(Error, Debug)]
pub enum CompileError {
    #[error("Lexer error at line {line}, column {column}: {message}")]
    LexerError {
        line: usize,
        column: usize,
        message: String,
    },

    #[error("Parser error at line {line}, column {column}: {message}")]
    ParserError {
        line: usize,
        column: usize,
        message: String,
    },

    #[error("Type error at line {line}, column {column}: {message}")]
    TypeError {
        line: usize,
        column: usize,
        message: String,
    },

    #[error("Code generation error: {0}")]
    CodeGenError(String),

    #[error("IO error: {0}")]
    IoError(#[from] std::io::Error),
}
