//! Lexical analysis - tokenizes .rfx source code

use crate::error::CompileError;
use anyhow::Result;

#[derive(Debug, Clone, PartialEq)]
pub enum Token {
    // Keywords
    Function,
    Const,
    Let,
    Return,
    If,
    Else,
    For,
    While,
    Export,
    Default,
    Import,
    From,

    // Identifiers and literals
    Identifier(String),
    Number(f64),
    String(String),
    Boolean(bool),

    // JSX/RFX
    JsxOpen,        // <
    JsxClose,       // >
    JsxSelfClose,   // />
    JsxFragment,    // <>

    // Operators
    Plus,
    Minus,
    Star,
    Slash,
    Percent,
    Equal,
    EqualEqual,
    NotEqual,
    Less,
    Greater,
    LessEqual,
    GreaterEqual,
    And,
    Or,
    Not,
    Arrow,          // =>

    // Delimiters
    LeftParen,
    RightParen,
    LeftBrace,
    RightBrace,
    LeftBracket,
    RightBracket,
    Semicolon,
    Comma,
    Dot,
    Colon,

    // Special
    Eof,
}

pub struct Lexer {
    source: String,
    position: usize,
    line: usize,
    column: usize,
}

impl Lexer {
    pub fn new(source: &str) -> Self {
        Self {
            source: source.to_string(),
            position: 0,
            line: 1,
            column: 1,
        }
    }

    pub fn tokenize(&mut self) -> Result<Vec<Token>> {
        let mut tokens = Vec::new();

        // TODO: Implement tokenization
        // For now, return empty vec
        tokens.push(Token::Eof);

        Ok(tokens)
    }

    fn current_char(&self) -> Option<char> {
        self.source.chars().nth(self.position)
    }

    fn advance(&mut self) {
        if let Some(ch) = self.current_char() {
            self.position += 1;
            if ch == '\n' {
                self.line += 1;
                self.column = 1;
            } else {
                self.column += 1;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_lexer_empty() {
        let mut lexer = Lexer::new("");
        let tokens = lexer.tokenize().unwrap();
        assert_eq!(tokens, vec![Token::Eof]);
    }
}
