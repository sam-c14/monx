# Form Validation Example

A complete user registration form with real-time validation, demonstrating RustFront's form handling capabilities.

## Features

- ✅ **Real-time Validation** - Validate as users type
- ✅ **Error Messages** - Clear, helpful error messages
- ✅ **Touch State** - Only show errors after field is touched
- ✅ **Complex Rules** - Username, email, password validation
- ✅ **Password Matching** - Confirm password validation
- ✅ **Submit State** - Loading indicators during submission
- ✅ **Success Feedback** - Success message after submission

## What This Demonstrates

### State Management
```rfx
const [formData, setFormData] = useState<FormData>({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
});
```

### Computed Values
```rfx
const computedErrors = useMemo(() => {
    // Validate all fields
    return newErrors;
}, [formData]);
```

### Conditional Rendering
```rfx
{showError("username") && (
    <span className="error-message">{errors.username}</span>
)}
```

## Development Workflow

### Source Files Only
This example contains **only source files**:
- `Form.rfx` - The component (what you write)
- `Cargo.toml` - Build configuration
- `index.html` - HTML entry point
- `README.md` - This file

No build artifacts (`pkg/`, `target/`) are committed!

### Running the Example

```bash
cd examples/form-validation

# Build (generates pkg/ locally)
rustfront build

# Development server (with hot reload)
rustfront dev --open
```

### What Happens
1. `Form.rfx` is compiled to Rust
2. Rust is compiled to WASM
3. Output goes to `pkg/` (gitignored)
4. Dev server serves the app
5. Changes trigger rebuild

### File Structure
```
form-validation/
├── Form.rfx              # Source (committed)
├── Cargo.toml            # Config (committed)
├── index.html            # HTML (committed)
├── README.md             # Docs (committed)
├── src/                  # Generated Rust (gitignored)
│   └── lib.rs            # Auto-generated from Form.rfx
└── pkg/                  # Build output (gitignored)
    ├── *.wasm            # Compiled binary
    └── *.js              # JS glue code
```

## Validation Rules

### Username
- Required
- 3-20 characters
- Only letters, numbers, underscores

### Email
- Required
- Valid email format

### Password
- Required
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

### Confirm Password
- Required
- Must match password

## Form Flow

1. **User types** → State updates
2. **Validation runs** → Errors computed
3. **Field blurs** → Marked as touched
4. **Show errors** → Only for touched fields
5. **Submit** → Mark all touched, validate, submit if valid
6. **Success** → Show message, reset form

## React Comparison

### React
```jsx
// npm install react react-dom
// Build creates node_modules/, build/ (hidden)

function Form() {
    const [data, setData] = useState({ ... });
    // ... validation logic
    return <form>...</form>;
}
```

### RustFront
```rfx
// cargo add rustfront
// Build creates target/, pkg/ (hidden)

function Form() {
    const [data, setData] = useState<FormData>({ ... });
    // ... validation logic
    return <form>...</form>;
}
```

Same developer experience, but:
- ✅ Smaller bundles (50KB vs 95KB)
- ✅ Faster runtime (<1ms vs 8-15ms)
- ✅ Type safety at compile time
- ✅ No garbage collection

## Next Steps

Try modifying the form:
- Add more fields (phone, address)
- Add async validation (check username availability)
- Add password strength meter
- Add file upload
- Add multi-step form

## Learn More

- [Form Handling Guide](../../docs/guides/forms.md)
- [State Management](../../docs/guides/state-management.md)
- [Validation Patterns](../../docs/guides/validation.md)
