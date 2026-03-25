# RustFront Development Guide

## Development Workflow (Like React/Vue)

RustFront follows the same development patterns as modern JavaScript frameworks - you write source files, and build artifacts are hidden from version control.

### What You See in the Repo

```
examples/counter/
├── Counter.rfx           ← Source file (what you write)
├── Cargo.toml            ← Build config
├── index.html            ← HTML entry
└── src/
    └── lib.rs            ← Auto-generated (not committed)
```

**No build artifacts committed!** (Just like `node_modules/` and `build/` in React)

### What's Hidden (.gitignore)

```
examples/counter/
├── pkg/                  ← Build output (like build/)
│   ├── *.wasm            ← Compiled binary
│   └── *.js              ← JS glue code
├── target/               ← Rust build cache (like node_modules/)
└── src/lib.rs            ← Generated from .rfx (like .d.ts files)
```

These are **generated** and **never committed**.

---

## React/Vue Comparison

### React Development

```bash
# What you see
src/
├── App.jsx               ← Source
├── Counter.jsx           ← Source
└── index.js              ← Entry

# What's hidden (gitignored)
node_modules/             ← Dependencies
build/                    ← Build output
.cache/                   ← Build cache

# Workflow
npm install               # Install dependencies
npm start                 # Dev server (builds in memory)
npm run build             # Production build → build/
```

### RustFront Development

```bash
# What you see
examples/counter/
├── Counter.rfx           ← Source
├── Cargo.toml            ← Config
└── index.html            ← Entry

# What's hidden (gitignored)
target/                   ← Build cache
pkg/                      ← Build output
src/lib.rs                ← Generated Rust

# Workflow
rustfront new my-app      # Create project
rustfront dev             # Dev server (builds in memory)
rustfront build           # Production build → pkg/
```

**Same pattern, different stack!**

---

## Developer Experience

### Writing Code

You write `.rfx` files (React-like syntax):

```rfx
// Counter.rfx
use rustfront::{useState};

export default function Counter() {
    const [count, setCount] = useState<i32>(0);

    return (
        <button onClick={() => setCount(count + 1)}>
            {count}
        </button>
    );
}
```

### Development Mode

```bash
rustfront dev
```

What happens:
1. Watch for `.rfx` file changes
2. Compile `.rfx` → Rust (in `.rustfront/` cache)
3. Compile Rust → WASM (in memory or temp)
4. Hot reload browser
5. **No build artifacts in your project directory!**

### Production Build

```bash
rustfront build --release
```

What happens:
1. Compile all `.rfx` files → Rust
2. Optimize Rust → WASM
3. Generate `pkg/` directory
4. Output ready for deployment

---

## File Structure

### Project Root
```
my-rustfront-app/
├── src/
│   ├── App.rfx               ← Your components
│   ├── Counter.rfx
│   └── Form.rfx
├── public/
│   └── index.html            ← HTML entry
├── Cargo.toml                ← Rust dependencies
├── package.json              ← Optional JS dependencies
├── .gitignore                ← Ignore build artifacts
└── README.md

# Gitignored (never committed):
├── .rustfront/               ← Compiler cache
├── target/                   ← Rust build cache
├── pkg/                      ← WASM output
├── node_modules/             ← JS dependencies (if any)
└── dist/                     ← Final build
```

### What Gets Committed
- ✅ Source code (`.rfx` files)
- ✅ Config files (`Cargo.toml`, `package.json`)
- ✅ HTML/CSS/assets
- ✅ Documentation
- ✅ Tests

### What Gets Ignored
- ❌ Build artifacts (`pkg/`, `target/`, `dist/`)
- ❌ Generated code (`src/**/*.rs` from `.rfx`)
- ❌ Dependencies (`node_modules/`)
- ❌ Cache files (`.rustfront/`)

---

## Examples Structure

### Counter Example (Minimal)

```
examples/counter/
├── Counter.rfx               ← Component source
├── Cargo.toml                ← Dependencies
└── index.html                ← HTML entry
```

**To run:**
```bash
cd examples/counter
rustfront build
rustfront dev --open
```

### Form Validation Example (Complex)

```
examples/form-validation/
├── Form.rfx                  ← Component with validation
├── Cargo.toml                ← Dependencies
├── index.html                ← Styled HTML
└── README.md                 ← Example documentation
```

**Features:**
- Real-time validation
- Error messages
- Submit handling
- Success feedback

**To run:**
```bash
cd examples/form-validation
rustfront build
rustfront dev --open
```

---

## Build Artifacts Explained

### During Development (gitignored)

```
.rustfront/                   ← Compiler cache (like .cache/)
├── counter.rs                ← Generated from Counter.rfx
└── form.rs                   ← Generated from Form.rfx

target/                       ← Rust build cache (like node_modules/)
└── wasm32-unknown-unknown/
    └── debug/
        └── *.wasm            ← Debug WASM binaries
```

### Production Build (gitignored)

```
pkg/                          ← Output (like build/)
├── counter.wasm              ← 35KB optimized binary
├── counter.js                ← 15KB glue code
├── counter.d.ts              ← TypeScript definitions
└── package.json              ← NPM package info
```

### What You Deploy

```
dist/                         ← Final output for hosting
├── index.html                ← Your HTML
├── assets/
│   ├── counter.wasm          ← From pkg/
│   └── counter.js            ← From pkg/
└── styles.css                ← Your CSS
```

---

## CLI Commands

### Create New Project
```bash
npx create-rustfront my-app
cd my-app
```

### Development
```bash
rustfront dev                 # Start dev server
rustfront dev --port 3000     # Custom port
rustfront dev --open          # Auto-open browser
```

### Building
```bash
rustfront build               # Debug build
rustfront build --release     # Optimized build
rustfront build --watch       # Watch mode
```

### Compiling Single Files
```bash
rustfront compile Counter.rfx            # Check syntax
rustfront compile Counter.rfx --check    # Type check only
rustfront compile Counter.rfx -o out.rs  # Generate Rust
```

### Project Management
```bash
rustfront new my-app          # New project
rustfront new my-app --template advanced
```

---

## IDE Setup

### VS Code

Install extensions:
- **RustFront** - Syntax highlighting for `.rfx`
- **rust-analyzer** - Rust language server
- **Error Lens** - Inline error messages

### .vscode/settings.json
```json
{
  "files.associations": {
    "*.rfx": "javascript"
  },
  "[rfx]": {
    "editor.defaultFormatter": "rustfront.formatter"
  },
  "rustfront.build.onSave": true
}
```

---

## Git Setup

### .gitignore
```gitignore
# Build artifacts (NEVER commit these!)
/target
**/target/
**/pkg/
*.wasm
*.wasm.d.ts

# Compiler cache
.rustfront/
*.rfx.rs

# Dependencies
node_modules/

# Build output
dist/
build/
```

### What to Commit

```bash
git add src/              # Your .rfx files
git add Cargo.toml        # Config
git add index.html        # HTML
git add README.md         # Docs
git add .gitignore        # Git config

# DON'T commit:
# pkg/, target/, node_modules/, .rustfront/
```

---

## Comparison with Other Frameworks

| Aspect | React | Vue | RustFront |
|--------|-------|-----|-----------|
| Source | `.jsx` | `.vue` | `.rfx` |
| Build Output | `build/` | `dist/` | `pkg/` |
| Dependencies | `node_modules/` | `node_modules/` | `target/` |
| Cache | `.cache/` | `.cache/` | `.rustfront/` |
| Commit Source? | ✅ Yes | ✅ Yes | ✅ Yes |
| Commit Build? | ❌ No | ❌ No | ❌ No |
| Dev Server | `npm start` | `npm run dev` | `rustfront dev` |
| Prod Build | `npm run build` | `npm run build` | `rustfront build` |

**All follow the same pattern: source files are committed, build artifacts are not.**

---

## Summary

✅ **Write** `.rfx` files (committed)
✅ **Run** `rustfront dev` (builds in memory)
✅ **Deploy** `pkg/` directory (gitignored in repo)

❌ **Don't** commit `pkg/`, `target/`, `node_modules/`
❌ **Don't** commit generated `.rs` files
❌ **Don't** commit WASM binaries

**It's just like React/Vue - write source, ignore builds!** 🚀

---

For more information:
- [Getting Started](./docs/getting-started/)
- [API Reference](./docs/api/)
- [Examples](./examples/)
