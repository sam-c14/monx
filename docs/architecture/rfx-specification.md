# .rfx File Extension Specification

## RustFront JSX (.rfx) - Hybrid Type System

The `.rfx` extension is a **hybrid file format** that combines:
- ✅ React/JSX syntax (80%+ compatible)
- ✅ TypeScript type annotations (for familiarity)
- ✅ Rust type annotations (for power users)
- ✅ Automatic compilation to optimized Rust/WASM

## 🎯 The Problem

```jsx
// App.jsx - Current problem
function Component({ user }: { user: Option<User> }) {
    //                  ^^^^^^^^ TypeScript syntax in JSX file ❌
    //                                    ^^^^^^^^^^^^ Rust type in JSX file ❌
}
```

Linters complain because:
- `.jsx` files don't support TypeScript annotations
- `.jsx` files don't support Rust types
- But we want BOTH!

## ✅ The Solution: .rfx Extension

```rfx
// App.rfx - Hybrid syntax!
function Component({ user }: { user: Option<User> }) {
    //                  ^^^^^^^^ TypeScript syntax ✅
    //                                    ^^^^^^^^^^^^ Rust type ✅
    // RustFront compiler understands BOTH!
}
```

## 📋 File Extension Rules

### 1. Basic Syntax (100% React Compatible)

```rfx
// Standard React/JSX - works exactly the same
function Counter() {
    const [count, setCount] = useState(0);

    return (
        <button onClick={() => setCount(count + 1)}>
            Count: {count}
        </button>
    );
}

export default Counter;
```

**Result:** 100% React compatible, compiles to Rust

### 2. TypeScript Mode (Familiar Types)

```rfx
// Use TypeScript syntax (familiar to most devs)
interface User {
    id: string;
    name: string;
    email?: string;  // Optional - compiles to Option<String>
}

function UserProfile({ user }: { user: User }) {
    return (
        <div>
            <h1>{user.name}</h1>
            {user.email && <p>{user.email}</p>}
        </div>
    );
}
```

**Compilation:**
```rust
// Compiles to Rust with proper types
struct User {
    id: String,
    name: String,
    email: Option<String>,  // Automatically converted!
}

fn user_profile(user: &User) -> DomNode {
    // ... optimized Rust code
}
```

### 3. Rust Mode (Power Users)

```rfx
// Use Rust types directly (for advanced control)
use rustfront::{Option, Result, Vec, Rc};

interface User {
    id: string;
    name: string;
    email: Option<string>;  // Explicit Rust type!
}

function UserProfile({ user }: { user: User }): Result<JSX.Element, Error> {
    if user.email.isNone() {
        return Err(new Error("Email required"));
    }

    return Ok(
        <div>
            <h1>{user.name}</h1>
            <p>{user.email.unwrap()}</p>
        </div>
    );
}
```

**Compilation:**
```rust
// Directly maps to Rust code
fn user_profile(user: &User) -> Result<DomNode, String> {
    if user.email.is_none() {
        return Err("Email required".to_string());
    }

    Ok(dom_node! {
        // ... optimized
    })
}
```

### 4. Hybrid Mode (Mix Both!)

```rfx
// Mix TypeScript and Rust types in the same file!

// TypeScript-style interface (familiar)
interface UserData {
    id: string;
    name: string;
    email?: string;  // TypeScript optional
}

// Rust-style types (explicit control)
type UserId = number & { readonly __brand: 'UserId' };

function fetchUser(id: UserId): Promise<Result<UserData, Error>> {
    //                 ^^^^^^ TypeScript style
    //                                  ^^^^^^ Rust Result type!

    return fetch(`/api/users/${id}`)
        .then(res => res.json())
        .then(data => Ok(data))
        .catch(err => Err(err));
}

function UserProfile({ userId }: { userId: UserId }) {
    const [user, setUser] = useState<Option<UserData>>(None);
    //                                ^^^^^^^^^^^^^^^^^^^ Rust Option type
    //                                       ^^^^^^^^ TypeScript interface

    useEffect(() => {
        fetchUser(userId).then(result => {
            result.match({
                Ok: (data) => setUser(Some(data)),
                Err: (error) => console.error(error)
            });
        });
    }, [userId]);

    return (
        <div>
            {user.match({
                Some: (u) => (
                    <div>
                        <h1>{u.name}</h1>
                        {u.email && <p>{u.email}</p>}
                    </div>
                ),
                None: () => <div>Loading...</div>
            })}
        </div>
    );
}
```

## 🔄 Type Conversion Rules

### TypeScript → Rust Automatic Conversion

| TypeScript | Rust | Notes |
|------------|------|-------|
| `string` | `String` | Owned string |
| `number` | `f64` or `i32` | Context-dependent |
| `boolean` | `bool` | Direct mapping |
| `T[]` | `Vec<T>` | Dynamic array |
| `T \| undefined` | `Option<T>` | Nullable values |
| `T \| null` | `Option<T>` | Nullable values |
| `any` | ❌ Compile error | Must specify type |
| `Promise<T>` | `Future<T>` | Async |
| `void` | `()` | Unit type |

### Rust Types Available

```rfx
// Import Rust types explicitly
use rustfront::{
    // Core types
    Option,     // Some(T) | None
    Result,     // Ok(T) | Err(E)
    Vec,        // Dynamic array
    Box,        // Heap allocation
    Rc,         // Reference counted
    Arc,        // Thread-safe Rc

    // Atomic types (for concurrency)
    Atomic,
    Mutex,
    RwLock,

    // Smart pointers
    RefCell,
    Cell,
};

// Use them naturally
function Component() {
    const [data, setData] = useState<Option<Vec<string>>>(None);
    const counter = new Atomic<number>(0);
    const shared = Rc.new({ value: 42 });
}
```

## 📝 Syntax Highlighting & IDE Support

### VS Code

```json
// .vscode/settings.json
{
  "files.associations": {
    "*.rfx": "javascript"  // Temporary: uses JS highlighting
  },
  "editor.formatOnSave": true,
  "[rfx]": {
    "editor.defaultFormatter": "rustfront.vscode-rfx"
  }
}
```

### WebStorm / IntelliJ

```xml
<!-- File types configuration -->
<pattern value="*.rfx" />
<fileType name="RustFront JSX"
          implementationClass="com.intellij.lang.javascript.JavaScriptFileType" />
```

## 🛠️ Compiler Behavior

### Mode Detection

```rfx
// Mode 1: Pure React (no types)
function Counter() {
    const [count, setCount] = useState(0);
    return <div>{count}</div>;
}
// Compiler infers types automatically

// Mode 2: TypeScript types
function Counter({ initial }: { initial: number }) {
    const [count, setCount] = useState<number>(initial);
    return <div>{count}</div>;
}
// Compiler converts TS types to Rust

// Mode 3: Rust types
function Counter({ initial }: { initial: i32 }) {
    const [count, setCount] = useState<i32>(initial);
    return <div>{count}</div>;
}
// Compiler uses Rust types directly

// Mode 4: Hybrid
function Counter({ initial }: { initial: number }) {
    const [count, setCount] = useState<Option<i32>>(None);
    //                                  ^^^^^^^^^^^ Rust type
    //           ^^^^^^ TypeScript syntax
    return <div>{count.unwrapOr(initial)}</div>;
}
// Compiler handles both!
```

### Compilation Pipeline

```
1. Parse .rfx file
   ↓
2. Detect type annotations
   - TypeScript syntax → Convert to Rust
   - Rust syntax → Use directly
   - Mixed → Handle both
   ↓
3. Generate Rust code
   ↓
4. Compile to WASM
   ↓
5. Output optimized bundle
```

## 📊 Type Safety Levels

### Level 1: Basic (No types)

```rfx
// Works like JavaScript
function Component({ name }) {
    return <div>Hello, {name}</div>;
}
```

**Safety:** Runtime checks only
**Compilation:** Infers types where possible

### Level 2: TypeScript (Familiar)

```rfx
// TypeScript syntax
interface Props {
    name: string;
    age?: number;
}

function Component({ name, age }: Props) {
    return <div>Hello, {name}, age {age || 'unknown'}</div>;
}
```

**Safety:** Compile-time null checks (Option conversion)
**Compilation:** Converts to Rust types

### Level 3: Rust (Maximum safety)

```rfx
// Rust syntax
interface Props {
    name: String;
    age: Option<u32>;
}

function Component({ name, age }: Props) {
    return (
        <div>
            Hello, {name}, age {age.unwrapOr(0)}
        </div>
    );
}
```

**Safety:** Full Rust guarantees
**Compilation:** Direct Rust mapping

### Level 4: Hybrid (Best of both)

```rfx
// Mix as needed
interface User {
    id: string;           // TypeScript
    name: String;         // Rust
    email: Option<String>; // Rust
    data?: any;           // ❌ Compile error - no 'any'
}

function UserCard({ user }: { user: User }) {
    return (
        <div>
            <h1>{user.name}</h1>
            {user.email.match({
                Some: (e) => <p>{e}</p>,
                None: () => <p>No email</p>
            })}
        </div>
    );
}
```

**Safety:** Maximum (best of both worlds)
**Compilation:** Optimized path for each type

## 🎨 Real-World Examples

### Example 1: Form Handling

```rfx
// forms/ContactForm.rfx
interface FormData {
    name: string;
    email: string;
    message: string;
}

interface ValidationError {
    field: string;
    message: string;
}

function ContactForm() {
    const [data, setData] = useState<FormData>({
        name: '',
        email: '',
        message: ''
    });

    const [errors, setErrors] = useState<Vec<ValidationError>>([]);

    const validate = (): Result<void, Vec<ValidationError>> => {
        let errors: Vec<ValidationError> = [];

        if (data.name.length < 2) {
            errors.push({
                field: 'name',
                message: 'Name must be at least 2 characters'
            });
        }

        if (!data.email.includes('@')) {
            errors.push({
                field: 'email',
                message: 'Invalid email'
            });
        }

        if (errors.length > 0) {
            return Err(errors);
        }

        return Ok(undefined);
    };

    const handleSubmit = (e: Event) => {
        e.preventDefault();

        const result = validate();
        result.match({
            Ok: () => {
                // Submit form
                console.log('Valid!', data);
            },
            Err: (errs) => {
                setErrors(errs);
            }
        });
    };

    return (
        <form onSubmit={handleSubmit}>
            <input
                value={data.name}
                onChange={e => setData({ ...data, name: e.target.value })}
            />

            {errors.iter().map(err => (
                <div key={err.field} className="error">
                    {err.message}
                </div>
            ))}

            <button type="submit">Submit</button>
        </form>
    );
}

export default ContactForm;
```

### Example 2: Data Fetching

```rfx
// hooks/useUser.rfx
use rustfront::{Option, Result, Rc};

type UserId = string & { readonly __brand: 'UserId' };

interface User {
    id: UserId;
    name: string;
    email: Option<string>;
}

async function fetchUser(id: UserId): Promise<Result<User, Error>> {
    try {
        const response = await fetch(`/api/users/${id}`);
        const data = await response.json();
        return Ok(data);
    } catch (error) {
        return Err(error as Error);
    }
}

function useUser(userId: UserId) {
    const [user, setUser] = useState<Option<User>>(None);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<Option<Error>>(None);

    useEffect(() => {
        setLoading(true);

        fetchUser(userId).then(result => {
            result.match({
                Ok: (u) => {
                    setUser(Some(u));
                    setError(None);
                },
                Err: (e) => {
                    setError(Some(e));
                    setUser(None);
                }
            });

            setLoading(false);
        });
    }, [userId]);

    return { user, loading, error };
}

export default useUser;
```

### Example 3: Concurrent Updates

```rfx
// components/Counter.rfx
use rustfront::Atomic;

function ConcurrentCounter() {
    // Use Atomic for thread-safe updates
    const counter = new Atomic<number>(0);
    const [display, setDisplay] = useState<number>(0);

    // Multiple async increments - safe!
    const handleIncrement = () => {
        Promise.all([
            counter.fetchAdd(1),
            counter.fetchAdd(1),
            counter.fetchAdd(1),
        ]).then(() => {
            setDisplay(counter.load());
        });
    };

    return (
        <div>
            <p>Count: {display}</p>
            <button onClick={handleIncrement}>+3</button>
        </div>
    );
}

export default ConcurrentCounter;
```

## 🚀 Migration Guide

### From .jsx to .rfx

```bash
# Simple rename
mv src/App.jsx src/App.rfx

# Or use the CLI
rustfront migrate jsx-to-rfx src/**/*.jsx
```

### From .tsx to .rfx

```bash
# Rename and keep types
mv src/App.tsx src/App.rfx

# CLI with type conversion
rustfront migrate tsx-to-rfx src/**/*.tsx --convert-types
```

## 📦 Project Setup

### package.json

```json
{
  "main": "src/App.rfx",
  "scripts": {
    "dev": "rustfront dev",
    "build": "rustfront build"
  },
  "rustfront": {
    "entry": "src/App.rfx",
    "typeSystem": "hybrid"  // "typescript" | "rust" | "hybrid"
  }
}
```

### tsconfig.json (Optional)

```json
{
  "compilerOptions": {
    "jsx": "react",
    "strict": true
  },
  "include": ["src/**/*.rfx"]
}
```

## 🎓 Best Practices

### 1. Start with TypeScript, Migrate to Rust

```rfx
// Phase 1: TypeScript (familiar)
interface User {
    email?: string;
}

// Phase 2: Hybrid (learning)
interface User {
    email: Option<string>;  // Rust type!
}

// Phase 3: Full Rust (power user)
struct User {
    email: Option<String>,
}
```

### 2. Use TypeScript for Props, Rust for State

```rfx
// Props: TypeScript (familiar API)
interface Props {
    userId: string;
    onUpdate?: (user: User) => void;
}

// State: Rust (safety)
function Component({ userId, onUpdate }: Props) {
    const [user, setUser] = useState<Option<User>>(None);
    const [loading, setLoading] = useState<bool>(true);
}
```

### 3. Mix Based on Needs

```rfx
// Use TypeScript where it's clearer
type Status = 'idle' | 'loading' | 'success' | 'error';

// Use Rust where safety matters
const data = useState<Result<Vec<Item>, Error>>(Ok([]));
```

## Summary

**.rfx Extension Benefits:**
- ✅ 100% React/JSX compatible
- ✅ TypeScript syntax supported
- ✅ Rust types available
- ✅ Mix both in same file
- ✅ Gradual adoption path
- ✅ Compile-time safety
- ✅ Zero runtime overhead

**Developer Experience:**
- Write familiar React code
- Add types progressively
- Use Rust when needed
- Get full safety guarantees

---

**`.rfx` = React + TypeScript + Rust in one file!** 🦀⚛️✨
