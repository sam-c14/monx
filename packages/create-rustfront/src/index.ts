#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import prompts from 'prompts';

async function main() {
  console.log(chalk.blue.bold('\n🦀 Create RustFront App\n'));

  const args = process.argv.slice(2);
  let projectName = args[0];

  if (!projectName) {
    const response = await prompts({
      type: 'text',
      name: 'projectName',
      message: 'Project name:',
      initial: 'my-rustfront-app',
    });
    projectName = response.projectName;
  }

  if (!projectName) {
    console.log(chalk.red('Project name is required'));
    process.exit(1);
  }

  const targetDir = path.join(process.cwd(), projectName);

  // Check if directory exists
  if (fs.existsSync(targetDir)) {
    const { overwrite } = await prompts({
      type: 'confirm',
      name: 'overwrite',
      message: `Directory ${projectName} already exists. Overwrite?`,
      initial: false,
    });

    if (!overwrite) {
      console.log(chalk.yellow('Cancelled'));
      process.exit(0);
    }

    fs.removeSync(targetDir);
  }

  console.log(chalk.cyan(`\n📁 Creating project in ${targetDir}...\n`));

  // Create directory structure
  fs.ensureDirSync(targetDir);
  fs.ensureDirSync(path.join(targetDir, 'src'));
  fs.ensureDirSync(path.join(targetDir, 'public'));

  // Create package.json
  const packageJson = {
    name: projectName,
    version: '0.1.0',
    private: true,
    description: 'A RustFront application',
    scripts: {
      dev: 'serve . -p 3000',
      build: 'wasm-pack build --target web --release',
      'build:dev': 'wasm-pack build --target web --dev',
      clean: 'rm -rf pkg target',
    },
    devDependencies: {
      serve: '^14.2.0',
    },
  };

  fs.writeJsonSync(path.join(targetDir, 'package.json'), packageJson, { spaces: 2 });

  // Create Cargo.toml
  const cargoToml = `[package]
name = "${projectName}"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
wasm-bindgen = "0.2"
web-sys = { version = "0.3", features = [
    "console",
    "Document",
    "Element",
    "HtmlElement",
    "Node",
    "Window",
    "Event",
    "EventTarget",
] }
js-sys = "0.3"
console_error_panic_hook = "0.1"
rustfront-core = "0.1"

[profile.release]
opt-level = "z"
lto = true
codegen-units = 1
panic = "abort"
`;

  fs.writeFileSync(path.join(targetDir, 'Cargo.toml'), cargoToml);

  // Create .gitignore
  const gitignore = `# Build artifacts
/target
/pkg
*.wasm
*.wasm.d.ts

# Dependencies
node_modules/
.pnpm-store/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store

# Environment
.env
.env.local

# RustFront
.rustfront/
*.rfx.rs
`;

  fs.writeFileSync(path.join(targetDir, '.gitignore'), gitignore);

  // Create App.rfx
  const appRfx = `/**
 * App.rfx - Main Application Component
 */

use rustfront::{useState};

export default function App() {
    const [count, setCount] = useState<i32>(0);

    return (
        <div className="app">
            <header>
                <h1>🦀 Welcome to RustFront!</h1>
                <p>Edit App.rfx and save to see changes</p>
            </header>

            <main>
                <div className="counter">
                    <button onClick={() => setCount(count - 1)}>-</button>
                    <span className="count">{count}</span>
                    <button onClick={() => setCount(count + 1)}>+</button>
                </div>
            </main>

            <footer>
                <p>Built with Rust + WebAssembly</p>
            </footer>
        </div>
    );
}
`;

  fs.writeFileSync(path.join(targetDir, 'src', 'App.rfx'), appRfx);

  // Create index.html
  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectName}</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .app {
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            padding: 40px;
            max-width: 600px;
            width: 90%;
        }

        header {
            text-align: center;
            margin-bottom: 40px;
        }

        h1 {
            color: #667eea;
            font-size: 36px;
            margin-bottom: 8px;
        }

        p {
            color: #666;
        }

        .counter {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 20px;
            margin: 40px 0;
        }

        button {
            width: 60px;
            height: 60px;
            font-size: 32px;
            border: none;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
        }

        .count {
            font-size: 72px;
            font-weight: 200;
            color: #333;
            min-width: 120px;
            text-align: center;
        }

        footer {
            text-align: center;
            color: #999;
            font-size: 14px;
            margin-top: 40px;
        }
    </style>
</head>
<body>
    <div id="app"></div>

    <script type="module">
        // In production, this loads the compiled WASM:
        // import init, { start } from './pkg/${projectName}.js';
        // await init();
        // start();

        // For now, showing development placeholder
        document.getElementById('app').innerHTML = \`
            <div class="app">
                <header>
                    <h1>🦀 ${projectName}</h1>
                    <p>Your RustFront app is ready!</p>
                </header>
                <main>
                    <div style="background: #f0f0f0; padding: 20px; border-radius: 8px;">
                        <h3 style="color: #667eea; margin-bottom: 12px;">Next Steps:</h3>
                        <ol style="color: #666; line-height: 2;">
                            <li>Run: <code style="background: #e0e0e0; padding: 2px 6px; border-radius: 4px;">pnpm install</code></li>
                            <li>Build: <code style="background: #e0e0e0; padding: 2px 6px; border-radius: 4px;">pnpm build</code></li>
                            <li>Dev: <code style="background: #e0e0e0; padding: 2px 6px; border-radius: 4px;">pnpm dev</code></li>
                        </ol>
                    </div>
                </main>
                <footer>
                    <p>Edit src/App.rfx to get started</p>
                </footer>
            </div>
        \`;
    </script>
</body>
</html>
`;

  fs.writeFileSync(path.join(targetDir, 'index.html'), indexHtml);

  // Create README.md
  const readme = `# ${projectName}

A RustFront application built with Rust and WebAssembly.

## Getting Started

### Install dependencies

\`\`\`bash
pnpm install
\`\`\`

### Development

\`\`\`bash
pnpm dev
\`\`\`

Open http://localhost:3000

### Build for production

\`\`\`bash
pnpm build
\`\`\`

Output will be in \`pkg/\` directory.

## Project Structure

\`\`\`
${projectName}/
├── src/
│   └── App.rfx           # Main component
├── index.html            # HTML entry point
├── Cargo.toml            # Rust dependencies
├── package.json          # NPM scripts
└── .gitignore            # Git ignore rules
\`\`\`

## Learn More

- [RustFront Documentation](https://rustfront.dev)
- [API Reference](https://rustfront.dev/api)
- [Examples](https://rustfront.dev/examples)
`;

  fs.writeFileSync(path.join(targetDir, 'README.md'), readme);

  console.log(chalk.green('✅ Project created successfully!\n'));
  console.log(chalk.cyan('Next steps:\n'));
  console.log(chalk.white(`  cd ${projectName}`));
  console.log(chalk.white('  pnpm install'));
  console.log(chalk.white('  pnpm dev\n'));
  console.log(chalk.gray('Happy coding! 🚀\n'));
}

main().catch((error) => {
  console.error(chalk.red('Error creating project:'), error);
  process.exit(1);
});
