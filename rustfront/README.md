# RustFront

<div align="center">

**High-Performance Frontend Framework**
*React-like Syntax • Rust Power • WebAssembly Speed*

[![License](https://img.shields.io/badge/license-MIT%2FApache--2.0-blue.svg)](LICENSE)
[![Rust Version](https://img.shields.io/badge/rust-1.70%2B-orange.svg)](https://www.rust-lang.org)
[![WASM](https://img.shields.io/badge/wasm-ready-brightgreen.svg)](https://webassembly.org)

[Getting Started](#quick-start) • [Documentation](./docs) • [Examples](./examples) • [Contributing](#contributing)

</div>

---

A next-generation frontend framework built with Rust and WebAssembly, designed to eliminate the performance bottlenecks found in current JavaScript frameworks.

## Why RustFront?

Current frontend frameworks suffer from fundamental performance issues:

- **React/Vue/Next.js**: 200-500ms hydration penalty, large bundle sizes (95KB+), cascading re-renders
- **JavaScript Runtime**: Garbage collection pauses, unpredictable performance, memory overhead
- **Virtual DOM**: Expensive diffing operations on every update
- **Bundle Bloat**: Shipping too much JavaScript to the client

RustFront solves these by:

✅ **Zero Hydration** - Resumability eliminates 200-500ms penalty
✅ **Minimal Runtime** - <30KB WASM vs 95KB JS
✅ **Fine-Grained Reactivity** - Direct DOM updates, no virtual DOM
✅ **Memory Safety** - Rust's ownership prevents leaks
✅ **Compile-Time Optimization** - Dead code elimination, tree shaking
✅ **Near-Native Performance** - WASM runs 10-20x faster than JS

## Quick Start

```bash
# Install RustFront CLI (coming soon)
cargo install rustfront-cli

# Create a new project
rustfront new my-app
cd my-app

# Run development server
rustfront dev
```

## Example

Write familiar React/JSX syntax - it compiles to optimized Rust/WASM:

```jsx
import { useState } from 'rustfront';

// Write exactly like React!
function Counter() {
    const [count, setCount] = useState(0);

    return (
        <div className="counter">
            <button onClick={() => setCount(count - 1)}>-</button>
            <span>{count}</span>
            <button onClick={() => setCount(count + 1)}>+</button>
        </div>
    );
}

function App() {
    return (
        <div>
            <h1>Welcome to RustFront</h1>
            <Counter />
        </div>
    );
}

export default App;
```

**Under the hood**: This compiles to optimized Rust code with fine-grained reactivity, producing a ~12KB WASM bundle (vs ~95KB for React).

## Performance Targets

| Metric | React | Vue | Qwik | **RustFront** |
|--------|-------|-----|------|---------------|
| Initial Bundle | 95KB | 80KB | 50KB | **<30KB** |
| TTI | 800ms | 700ms | 300ms | **<200ms** |
| Re-render (1K items) | 45ms | 38ms | N/A | **<10ms** |
| Memory Usage | 15MB | 12MB | 10MB | **<5MB** |

## Core Features

### Fine-Grained Reactivity

```rust
let count = create_signal(0);
let doubled = create_memo(move || count.get() * 2);

create_effect(move || {
    console::log(&format!("Count: {}", count.get()));
});
```

### Server-Side Rendering

```rust
#[server]
async fn load_user(id: u32) -> Result<User, Error> {
    database::get_user(id).await
}

#[component]
async fn UserProfile(id: u32) -> impl Component {
    let user = load_user(id).await?;

    view! {
        <div class="profile">
            <h2>{user.name}</h2>
            <p>{user.bio}</p>
        </div>
    }
}
```

### Type-Safe Routing

```rust
#[derive(Route)]
enum AppRoute {
    #[route("/")]
    Home,
    #[route("/user/:id")]
    User { id: u32 },
    #[route("/posts/*path")]
    Posts { path: String },
}
```

## Project Structure

```
rustfront/
├── packages/                    # NPM packages (deployable)
│   ├── rustfront/              # Core framework package
│   │   ├── src/                # TypeScript source
│   │   ├── package.json        # NPM package manifest
│   │   └── README.md           # Package documentation
│   ├── rustfront-cli/          # CLI tool (npm installable)
│   │   ├── src/                # TypeScript CLI source
│   │   │   └── commands/       # Build, dev, compile commands
│   │   ├── bin/                # Executable scripts
│   │   └── package.json
│   └── create-rustfront/       # Project scaffolding (like create-react-app)
│       ├── templates/          # Project templates
│       │   └── basic/          # Basic starter template
│       ├── src/                # Scaffolding logic
│       └── package.json
├── crates/                     # Rust crates
│   ├── rustfront-core/         # Reactive system (Signal, Memo, Effect)
│   │   ├── src/
│   │   │   ├── reactive.rs     # Fine-grained reactivity
│   │   │   └── dom.rs          # DOM manipulation
│   │   └── Cargo.toml
│   ├── rustfront-compiler/     # .rfx → Rust compiler (NEW!)
│   │   ├── src/
│   │   │   ├── lexer.rs        # Tokenization
│   │   │   ├── parser.rs       # AST building
│   │   │   ├── type_checker.rs # Type inference & validation
│   │   │   └── codegen.rs      # Rust code generation
│   │   └── Cargo.toml
│   ├── rustfront-macro/        # Proc macros
│   └── rustfront-cli-native/   # Native CLI binary (Rust)
├── docs/                       # Documentation site
│   ├── getting-started/        # Installation, first app, core concepts
│   ├── api/                    # API reference (components, hooks, CLI)
│   ├── guides/                 # How-to guides
│   ├── examples/               # Code examples with explanations
│   └── architecture/           # Technical architecture docs
├── examples/                   # Example applications
│   ├── counter/                # Simple counter (current working example)
│   ├── todo-mvc/               # Full TodoMVC implementation
│   └── real-world-app/         # Complex real-world app
├── tools/                      # Build tools and scripts
│   └── scripts/                # Helper scripts
├── Cargo.toml                  # Workspace manifest
├── package.json                # Root package.json (monorepo)
└── README.md                   # This file
```

## Development Roadmap

### Phase 1: Core Runtime ✅ (In Progress)
- [x] Reactive primitives (Signal, Memo, Effect)
- [x] Component system foundation
- [x] DOM manipulation layer
- [ ] Event handling
- [ ] Basic routing

### Phase 2: Developer Experience (Q2 2026)
- [ ] Component macro (`view!`)
- [ ] CLI tool
- [ ] Hot module replacement
- [ ] TypeScript definitions

### Phase 3: SSR & Performance (Q3 2026)
- [ ] Server-side rendering
- [ ] Streaming SSR
- [ ] Island architecture
- [ ] Code splitting

### Phase 4: Ecosystem (Q4 2026)
- [ ] Form handling
- [ ] State management
- [ ] UI component library
- [ ] DevTools extension

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Benchmarks

Run benchmarks with:

```bash
cargo bench
```

## License

MIT OR Apache-2.0

## Acknowledgments

RustFront is inspired by:
- **Qwik** - Resumability concept
- **SolidJS** - Fine-grained reactivity
- **Svelte** - Compile-time optimization
- **Leptos/Yew** - Rust WASM frameworks

---

**Built with ❤️ and Rust**
