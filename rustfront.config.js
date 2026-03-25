/** @type {import('@rustfront/cli').RustFrontConfig} */
export default {
  // Entry point
  entry: 'src/App.jsx',

  // Output configuration
  outDir: 'dist',
  publicDir: 'public',

  // Development server
  server: {
    port: 3000,
    host: 'localhost',
    open: true,
    hmr: {
      enabled: true,
      port: 3001,
      overlay: true, // Show errors as overlay
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },

  // Build configuration
  build: {
    target: 'esnext',
    minify: true,
    sourcemap: true,

    // Code splitting
    splitting: true,
    chunkSizeLimit: 500, // KB

    // WASM optimization
    wasm: {
      optimize: 'size', // 'size' | 'speed' | 'balanced'
      asyncLoad: true,
      streamingInstantiation: true,
    },

    // Output structure
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['rustfront'],
        },
      },
    },
  },

  // Type checking (Rust compiler level!)
  typeCheck: {
    // Enable strict Rust-level type checking
    strict: true,

    // Rust compiler checks that TypeScript can't do
    rustCompilerChecks: true,

    // Enforce Option<T> for nullable values
    nullSafety: 'strict', // 'strict' | 'warn' | 'off'

    // Check for potential memory issues
    memoryChecks: true,

    // Enforce Result<T, E> for fallible operations
    errorHandling: 'strict', // 'strict' | 'warn' | 'off'

    // Check for data races in async code
    concurrencyChecks: true,

    // Integer overflow checks
    overflowChecks: 'debug', // 'always' | 'debug' | 'never'

    // Array bounds checking
    boundsChecks: 'always', // 'always' | 'debug' | 'never'
  },

  // Linting (Rust Clippy style)
  lint: {
    // Enable Rust Clippy-style lints
    clippy: true,

    rules: {
      // Memory safety
      'no-unsafe': 'error', // No unsafe Rust code
      'no-memory-leak': 'error',
      'no-dangling-pointer': 'error',

      // Null safety
      'explicit-option-type': 'warn', // Use Option<T> not T | undefined
      'no-unwrap': 'warn', // Prefer unwrap_or or match
      'no-expect': 'warn', // Handle errors properly

      // Error handling
      'explicit-result-type': 'warn', // Use Result<T, E>
      'no-panic': 'error', // No panic! in production
      'handle-all-errors': 'error',

      // Concurrency
      'no-data-race': 'error',
      'no-send-across-threads': 'error',
      'proper-lifetime': 'error',

      // Performance
      'no-clone-on-copy': 'warn',
      'large-stack-arrays': 'warn',
      'inefficient-to-string': 'warn',

      // Code quality
      'exhaustive-match': 'error', // All match arms required
      'unused-variables': 'warn',
      'dead-code': 'warn',
    },
  },

  // Code formatting (rustfmt style)
  format: {
    indentStyle: 'spaces',
    indentWidth: 4, // Rust convention
    lineWidth: 100,
    semi: true,
    singleQuote: false,
    trailingComma: 'always',
    bracketSpacing: true,
  },

  // Testing
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      enabled: true,
      reporter: ['text', 'html', 'lcov'],
      threshold: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },

  // Performance optimizations
  optimize: {
    // Tree shaking
    treeShake: true,

    // Dead code elimination (Rust-level)
    deadCodeElimination: true,

    // Inline small functions
    inlining: true,

    // Link-time optimization
    lto: 'thin', // 'fat' | 'thin' | 'off'

    // Compile-time evaluation
    constEval: true,
  },

  // SSR configuration
  ssr: {
    enabled: false,
    entry: 'src/server.jsx',
    format: 'esm',
    streaming: true,
    islands: true,
  },

  // Islands architecture
  islands: {
    // Only hydrate interactive components
    selectiveHydration: true,

    // Lazy load islands
    lazyLoad: true,

    // Mark components as static (no WASM shipped)
    autoDetectStatic: true,
  },

  // Bundle analysis
  analyze: {
    enabled: false, // Enable with --analyze flag
    open: true,
    filename: 'bundle-analysis.html',
  },

  // Environment variables
  env: {
    // Prefix for exposed env vars
    prefix: 'RUSTFRONT_',
  },

  // Plugins
  plugins: [
    // Add custom plugins here
  ],

  // Compiler options (passed to Rust compiler)
  rustc: {
    // Optimization level
    optLevel: 'z', // 'z' (size) | 's' (size) | '3' (speed) | '2' | '1' | '0'

    // Enable LTO
    lto: true,

    // Codegen units (1 = best optimization, slower compile)
    codegenUnits: 1,

    // Panic behavior
    panic: 'abort', // 'abort' | 'unwind'

    // Target features
    targetFeatures: [
      '+simd128', // Enable SIMD
    ],

    // Custom rustc flags
    flags: [
      '-C', 'embed-bitcode=yes',
    ],
  },

  // WASM-specific options
  wasmPack: {
    target: 'web',
    outDir: 'pkg',
    scope: '@rustfront',

    // wasm-opt settings
    wasmOpt: {
      enabled: true,
      level: 'z', // 'z' (size) | '3' (speed)
      passes: [
        'strip-debug',
        'strip-dwarf',
        'strip-producers',
      ],
    },
  },

  // Experimental features
  experimental: {
    // Incremental compilation
    incremental: true,

    // Parallel compilation
    parallel: true,

    // Cached builds
    cache: true,
    cacheDir: 'node_modules/.rustfront',

    // Future features
    futureFlags: {
      // Enhanced const evaluation
      constGenerics: false,
    },
  },
};
