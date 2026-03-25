//! Type checker - validates and infers types

use crate::error::CompileError;
use crate::parser::AstNode;
use anyhow::Result;
use std::collections::HashMap;

#[derive(Debug, Clone, PartialEq)]
pub enum Type {
    I32,
    F64,
    String,
    Bool,
    Void,
    Array(Box<Type>),
    Function {
        params: Vec<Type>,
        return_type: Box<Type>,
    },
    Custom(String),
}

pub struct TypedAst {
    pub node: AstNode,
    pub types: HashMap<String, Type>,
}

pub struct TypeChecker<'a> {
    ast: &'a AstNode,
    type_env: HashMap<String, Type>,
}

impl<'a> TypeChecker<'a> {
    pub fn new(ast: &'a AstNode) -> Self {
        Self {
            ast,
            type_env: HashMap::new(),
        }
    }

    pub fn check(&mut self) -> Result<TypedAst> {
        // TODO: Implement type checking
        Ok(TypedAst {
            node: self.ast.clone(),
            types: self.type_env.clone(),
        })
    }

    fn infer_type(&mut self, node: &AstNode) -> Result<Type> {
        // TODO: Implement type inference
        Ok(Type::Void)
    }
}
