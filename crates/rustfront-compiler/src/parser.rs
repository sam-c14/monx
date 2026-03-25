//! Parser - builds AST from tokens

use crate::error::CompileError;
use crate::lexer::Token;
use anyhow::Result;

#[derive(Debug, Clone)]
pub enum AstNode {
    Program {
        body: Vec<AstNode>,
    },
    FunctionDeclaration {
        name: String,
        params: Vec<String>,
        body: Vec<AstNode>,
        is_export: bool,
    },
    VariableDeclaration {
        name: String,
        value: Box<AstNode>,
        is_const: bool,
    },
    ReturnStatement {
        value: Box<AstNode>,
    },
    JsxElement {
        tag: String,
        attributes: Vec<(String, AstNode)>,
        children: Vec<AstNode>,
    },
    Identifier(String),
    Literal(LiteralValue),
}

#[derive(Debug, Clone)]
pub enum LiteralValue {
    Number(f64),
    String(String),
    Boolean(bool),
    Null,
}

pub struct Parser {
    tokens: Vec<Token>,
    position: usize,
}

impl Parser {
    pub fn new(tokens: Vec<Token>) -> Self {
        Self {
            tokens,
            position: 0,
        }
    }

    pub fn parse(&mut self) -> Result<AstNode> {
        // TODO: Implement parsing
        // For now, return empty program
        Ok(AstNode::Program { body: vec![] })
    }

    fn current_token(&self) -> &Token {
        self.tokens.get(self.position).unwrap_or(&Token::Eof)
    }

    fn advance(&mut self) {
        self.position += 1;
    }
}
