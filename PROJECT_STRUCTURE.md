# RustFront Project Structure

This document explains the professional folder structure of RustFront, designed for maintainability, scalability, and ease of deployment.

## Overview

RustFront is organized as a **monorepo** with clear separation between:
- **NPM packages** (JavaScript/TypeScript, deployable to npm)
- **Rust crates** (Core framework, compiler, native tooling)
- **Documentation** (User guides, API reference, architecture)
- **Examples** (Working applications demonstrating features)

---

## Directory Structure

### `/packages` - NPM Packages (Deployable)

These packages are published to npm and used by developers:

#### `packages/rustfront/`
**Main framework package**
- **Purpose**: Core TypeScript types, JSX runtime, and framework API
- **Exports**: TypeScript definitions, JSX runtime, utility functions
- **Install**: `npm install rustfront`
- **Key Files**:
  - `src/index.ts` - Main exports
  - `src/jsx-runtime.ts` - JSX transformation runtime
  - `package.json` - NPM manifest

#### `packages/rustfront-cli/`
**CLI tool for building and compiling**
- **Purpose**: Command-line interface for building, compiling .rfx files, and development server
- **Exports**: CLI commands (`rustfront build`, `rustfront dev`, etc.)
- **Install**: `npm install -g rustfront-cli`
- **Key Files**:
  - `src/index.ts` - CLI entry point
  - `src/commands/build.ts` - Build command
  - `src/commands/dev.ts` - Development server
  - `src/commands/compile.ts` - .rfx compiler interface
  - `src/commands/new.ts` - Project scaffolding
  - `bin/rustfront.js` - Executable shim

#### `packages/create-rustfront/`
**Project scaffolding tool (like create-react-app)**
- **Purpose**: Quick project setup with templates
- **Usage**: `npx create-rustfront my-app`
- **Key Files**:
  - `src/index.ts` - Scaffolding logic
  - `templates/basic/` - Basic starter template
  - `templates/advanced/` - Advanced template with routing, etc.

---

### `/crates` - Rust Crates

Core framework implementation in Rust:

#### `crates/rustfront-core/`
**Core reactive system and DOM manipulation**
- **Purpose**: Fine-grained reactivity (Signal, Memo, Effect) and DOM utilities
- **Used by**: All WASM applications
- **Key Files**:
  - `src/lib.rs` - Crate entry point
  - `src/reactive.rs` - Reactive primitives (Signal, Effect, Memo)
  - `src/dom.rs` - DOM manipulation utilities
  - `Cargo.toml` - Crate manifest

**API Example**:
```rust
use rustfront_core::{create_signal, create_effect};

let (count, set_count) = create_signal(0);

create_effect(move || {
    console::log(&format!("Count: {}", count.get()));
});

set_count.set(5); // Triggers effect
```

#### `crates/rustfront-compiler/`
**RFX → Rust compiler**
- **Purpose**: Transpiles .rfx files (React-like JSX syntax) to Rust code
- **Pipeline**: Lexer → Parser → Type Checker → Code Generator
- **Key Files**:
  - `src/lib.rs` - Compiler API
  - `src/lexer.rs` - Tokenization
  - `src/parser.rs` - AST building
  - `src/type_checker.rs` - Type inference and validation
  - `src/codegen.rs` - Rust code generation
  - `src/error.rs` - Error types
  - `Cargo.toml` - Crate manifest

**API Example**:
```rust
use rustfront_compiler::{compile, CompileOptions};

let rfx_source = r#"
    function Counter() {
        const [count, setCount] = useState(0);
        return <button>{count}</button>;
    }
"#;

let rust_code = compile(rfx_source, CompileOptions::default())?;
// Generates optimized Rust code
```

#### `crates/rustfront-macro/`
**Proc macros for compile-time optimizations**
- **Purpose**: Rust procedural macros for `view!`, `component!`, etc.
- **Status**: Planned

#### `crates/rustfront-cli-native/`
**Native CLI binary (Rust)**
- **Purpose**: High-performance native CLI tool
- **Called by**: `rustfront-cli` npm package
- **Status**: Planned

---

### `/docs` - Documentation

Comprehensive documentation for users and contributors:

#### `docs/getting-started/`
**New user documentation**
- `quick-start.md` - 5-minute quick start guide
- `installation.md` - Detailed installation instructions
- `first-app.md` - Building your first RustFront app
- `build-instructions.md` - Build process details
- `core-concepts.md` - Framework concepts

#### `docs/api/`
**API reference**
- `components.md` - Component API
- `hooks.md` - useState, useEffect, etc.
- `reactivity.md` - Signal, Memo, Effect primitives
- `cli.md` - CLI command reference

#### `docs/guides/`
**How-to guides**
- `state-management.md` - Managing application state
- `event-handling.md` - Handling user events
- `routing.md` - Client-side routing
- `performance.md` - Performance optimization tips
- `typescript.md` - TypeScript integration

#### `docs/examples/`
**Code examples with explanations**
- `counter.md` - Counter example walkthrough
- `todo-mvc.md` - TodoMVC implementation
- `real-world.md` - Real-world application patterns

#### `docs/architecture/`
**Technical architecture**
- `compiler.md` - Compiler architecture and pipeline
- `rfx-specification.md` - .rfx file format specification
- `reactivity.md` - Reactive system design
- `build-pipeline.md` - Build and compilation process
- `wasm.md` - WASM integration details

---

### `/examples` - Example Applications

Working applications demonstrating RustFront features:

#### `examples/counter/`
**Simple counter application** (Current working example)
- **Demonstrates**: Basic reactivity, event handling, state management
- **Files**:
  - `Counter.rfx` - Conceptual RFX source
  - `src/lib.rs` - Actual Rust implementation (what compiler will generate)
  - `index.html` - HTML entry point
  - `Cargo.toml` - Crate configuration
  - `README.md` - Example documentation

**Run it**:
```bash
cd examples/counter
wasm-pack build --target web --release
python3 -m http.server 8000
```

#### `examples/todo-mvc/`
**Full TodoMVC implementation**
- **Demonstrates**: Complex state, list rendering, filtering, persistence
- **Status**: Planned

#### `examples/real-world-app/`
**Complex real-world application**
- **Demonstrates**: Routing, API calls, authentication, optimization
- **Status**: Planned

---

### `/tools` - Build Tools and Scripts

Build automation and developer tools:

#### `tools/scripts/`
- `build-all.sh` - Build all packages and crates
- `test-all.sh` - Run all tests
- `publish.sh` - Publish packages to npm
- `benchmark.sh` - Run performance benchmarks

---

## Root Files

### `Cargo.toml`
**Rust workspace manifest**
- Defines workspace members (all crates)
- Shared dependencies
- Build profiles (release optimization)

### `package.json`
**NPM workspace manifest**
- Defines npm workspace packages
- Root-level scripts (`build`, `dev`, `test`)
- Shared dev dependencies

### `README.md`
**Main project README**
- Overview and features
- Quick start guide
- Links to documentation
- Community and contributing info

---

## Deployment Strategy

### NPM Packages (User-facing)

1. **rustfront** - Core framework
   ```bash
   npm install rustfront
   ```

2. **rustfront-cli** - CLI tool
   ```bash
   npm install -g rustfront-cli
   # or
   npx rustfront build
   ```

3. **create-rustfront** - Project scaffolding
   ```bash
   npx create-rustfront my-app
   ```

### Rust Crates (Internal)

Published to crates.io for Rust developers:

```toml
[dependencies]
rustfront-core = "0.1.0"
rustfront-compiler = "0.1.0"
```

---

## Development Workflow

### For Framework Development

```bash
# Clone repository
git clone https://github.com/yourusername/rustfront.git
cd rustfront

# Install dependencies
pnpm install
cargo build

# Run tests
pnpm test
cargo test

# Build all
pnpm build
cargo build --release
```

### For Users

```bash
# Create new project
npx create-rustfront my-app
cd my-app

# Build and run
rustfront build
rustfront dev
```

---

## Key Design Principles

1. **Separation of Concerns**
   - NPM packages for JavaScript/TypeScript integration
   - Rust crates for core functionality
   - Clear boundaries between layers

2. **Deployability**
   - All packages can be independently published
   - Semantic versioning
   - Clear dependency management

3. **Maintainability**
   - Modular architecture
   - Clear file organization
   - Comprehensive documentation

4. **Scalability**
   - Monorepo structure allows easy addition of new packages/crates
   - Shared tooling and configuration
   - Consistent patterns across modules

5. **Professional Standards**
   - TypeScript for type safety
   - Rust for performance and safety
   - Comprehensive testing
   - CI/CD integration ready

---

## Migration from Old Structure

The old structure had:
- Mixed documentation files in root
- Example directly in `examples/counter-rfx`
- No separate compiler crate
- No npm packages

New structure provides:
- ✅ Organized docs in `/docs`
- ✅ Deployable npm packages in `/packages`
- ✅ Abstracted compiler in `crates/rustfront-compiler`
- ✅ Clean separation of framework and examples
- ✅ Professional CLI tooling
- ✅ Ready for npm/pnpm deployment

---

## Next Steps

1. **Implement .rfx compiler** (`crates/rustfront-compiler`)
2. **Build CLI commands** (`packages/rustfront-cli`)
3. **Create project templates** (`packages/create-rustfront/templates`)
4. **Write comprehensive docs** (`docs/`)
5. **Add more examples** (`examples/`)
6. **Set up CI/CD** for automated testing and publishing

---

**Last Updated**: 2026-03-25
**Version**: 0.1.0
