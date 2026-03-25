# RustFront CLI Workflow

## Complete Setup (Like create-react-app)

### Installing the CLI

```bash
# Global install (when published to npm)
npm install -g rustfront-cli

# Or use with npx
npx create-rustfront my-app
```

---

## Creating a New Project

### Option 1: Using create-rustfront

```bash
npx create-rustfront my-app
cd my-app
```

**What gets created:**

```
my-app/
├── src/
│   └── App.rfx               ✅ Your component source
├── index.html                ✅ HTML entry point
├── package.json              ✅ NPM scripts (dev, build, clean)
├── Cargo.toml                ✅ Rust dependencies
├── .gitignore                ✅ Ignores pkg/, target/, etc.
└── README.md                 ✅ Project documentation
```

**ALL files are created automatically!** No manual setup needed.

### Option 2: Using rustfront CLI

```bash
rustfront new my-app
cd my-app
```

Same result - creates complete project structure.

---

## Development Workflow

### 1. Install Dependencies

```bash
pnpm install
```

This installs:
- `serve` - Development server
- Any other JS dependencies

### 2. Start Development Server

```bash
pnpm dev
```

**What happens:**
- Starts dev server on http://localhost:3000
- Serves your app
- (When compiler is ready) Watches .rfx files and rebuilds on change

### 3. Build for Production

```bash
pnpm build
```

**What happens:**
- Compiles Form.rfx → Rust → WASM
- Optimizes with wasm-opt
- Output: `pkg/` directory
  - `*.wasm` - Compiled binary (35KB)
  - `*.js` - JS glue code (15KB)
  - `*.d.ts` - TypeScript definitions

### 4. Clean Build Artifacts

```bash
pnpm clean
```

Removes `pkg/` and `target/` directories.

---

## Example Workflow

### Counter Example

```bash
# Navigate to example
cd examples/counter

# Install dependencies
pnpm install

# Start dev server
pnpm dev
```

**Opens:** http://localhost:3000

**What you see:**
- Working counter with +/- buttons
- Real Rust code compiled to WASM
- Console logs showing Rust execution

### Form Validation Example

```bash
cd examples/form-validation
pnpm install
pnpm dev
```

**Opens:** http://localhost:3001

**What you see:**
- Source file demonstration
- Explanation of development workflow
- Link to working counter example

---

## Comparison with React/Vue

### React

```bash
# Create project
npx create-react-app my-app
cd my-app

# Install dependencies
npm install

# Start dev server
npm start

# Build for production
npm run build
```

### RustFront

```bash
# Create project
npx create-rustfront my-app
cd my-app

# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build
```

**Same pattern!** Familiar workflow for React/Vue developers.

---

## What's Automated

### ✅ create-rustfront Creates:

1. **package.json** with scripts:
   - `dev` - Start dev server
   - `build` - Build for production
   - `build:dev` - Build in debug mode
   - `clean` - Remove build artifacts

2. **Cargo.toml** with dependencies:
   - `wasm-bindgen`
   - `web-sys`
   - `rustfront-core`
   - Profile settings (release optimization)

3. **.gitignore** that excludes:
   - `pkg/` (build output)
   - `target/` (Rust cache)
   - `node_modules/` (JS deps)
   - `*.wasm` (binaries)
   - Generated files

4. **src/App.rfx** - Starter component

5. **index.html** - HTML entry with styling

6. **README.md** - Project documentation

### ❌ You DON'T manually create:

- ❌ package.json
- ❌ Cargo.toml
- ❌ .gitignore
- ❌ Project structure
- ❌ Build scripts

**Everything is scaffolded automatically!**

---

## Running from Root

### Quick Commands

```bash
# From project root
pnpm example:counter       # Run counter example
pnpm example:form          # Run form validation example
```

### What These Do

```bash
# example:counter =
cd examples/counter && pnpm install && pnpm dev

# example:form =
cd examples/form-validation && pnpm install && pnpm dev
```

---

## Publishing Your App

### 1. Build for Production

```bash
pnpm build
```

### 2. Deploy pkg/ Directory

```bash
# Deploy to Netlify/Vercel
netlify deploy --dir=pkg

# Or copy to your server
scp -r pkg/* user@server:/var/www/my-app/
```

### 3. Serve with Any Static Server

```bash
# Using serve
npx serve pkg

# Using nginx (example config)
server {
    listen 80;
    server_name myapp.com;
    root /var/www/my-app/pkg;
}
```

---

## CI/CD Integration

### GitHub Actions

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - uses: actions-rs/toolchain@v1
        with:
          toolchain: stable
          target: wasm32-unknown-unknown

      - name: Install wasm-pack
        run: cargo install wasm-pack

      - name: Install dependencies
        run: pnpm install

      - name: Build
        run: pnpm build

      - name: Deploy
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./pkg
```

---

## Summary

### User Runs:

```bash
# Create project with ALL files
npx create-rustfront my-app

# Install dependencies
cd my-app && pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build
```

### CLI Creates:

- ✅ package.json (with dev/build scripts)
- ✅ Cargo.toml (with dependencies)
- ✅ .gitignore (exclude build artifacts)
- ✅ Source files (App.rfx)
- ✅ HTML/CSS boilerplate
- ✅ README documentation

### Developer Experience:

**Same as React/Vue:**
- Single command to create project
- Familiar npm/pnpm scripts
- Dev server with hot reload (when compiler ready)
- Build command for production
- No manual configuration needed

**The CLI handles EVERYTHING!** 🚀

---

**When Published to NPM:**

```bash
# Anyone can install and use
npm install -g rustfront-cli

# Or directly
npx create-rustfront my-awesome-app

# Gets complete, ready-to-use project!
```
