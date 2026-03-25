import chalk from 'chalk';
import ora from 'ora';
import prompts from 'prompts';
import path from 'path';
import fs from 'fs-extra';

interface NewOptions {
  template?: string;
}

export async function newCommand(projectName: string, options: NewOptions) {
  console.log(chalk.blue('🦀 Create RustFront App'));
  console.log('');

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
      console.log(chalk.yellow('Operation cancelled'));
      return;
    }

    fs.removeSync(targetDir);
  }

  const spinner = ora('Creating project...').start();

  try {
    // Create directory
    fs.ensureDirSync(targetDir);

    // Copy template
    const template = options.template || 'basic';
    // TODO: Copy from templates directory
    // For now, create a basic structure

    // Create Cargo.toml
    const cargoToml = `[package]
name = "${projectName}"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
wasm-bindgen = "0.2"
rustfront-core = "0.1"
web-sys = { version = "0.3", features = ["console", "Document", "Element", "Window"] }
console_error_panic_hook = "0.1"
`;

    fs.writeFileSync(path.join(targetDir, 'Cargo.toml'), cargoToml);

    // Create src/lib.rs
    fs.ensureDirSync(path.join(targetDir, 'src'));
    const libRs = `use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn start() {
    console_error_panic_hook::set_once();
    web_sys::console::log_1(&"Hello from RustFront!".into());
}
`;

    fs.writeFileSync(path.join(targetDir, 'src', 'lib.rs'), libRs);

    // Create index.html
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectName}</title>
</head>
<body>
    <div id="app"></div>
    <script type="module">
        import init, { start } from './pkg/${projectName}.js';
        await init();
        start();
    </script>
</body>
</html>
`;

    fs.writeFileSync(path.join(targetDir, 'index.html'), indexHtml);

    spinner.succeed(chalk.green('Project created!'));
    console.log('');
    console.log(chalk.cyan('Next steps:'));
    console.log(`  cd ${projectName}`);
    console.log('  rustfront build');
    console.log('  rustfront dev');
  } catch (error) {
    spinner.fail(chalk.red('Failed to create project!'));
    console.error(error);
    process.exit(1);
  }
}
