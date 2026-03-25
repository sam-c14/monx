import { spawn } from 'child_process';
import chalk from 'chalk';
import ora from 'ora';
import path from 'path';
import fs from 'fs';

interface BuildOptions {
  release?: boolean;
  watch?: boolean;
}

export async function buildCommand(options: BuildOptions) {
  console.log(chalk.blue('🦀 RustFront Build'));
  console.log('');

  const spinner = ora('Building project...').start();

  try {
    // Check if Cargo.toml exists
    if (!fs.existsSync('Cargo.toml')) {
      spinner.fail(chalk.red('No Cargo.toml found. Are you in a RustFront project?'));
      process.exit(1);
    }

    // Build with wasm-pack
    const args = [
      'build',
      '--target', 'web',
      options.release ? '--release' : '--dev',
    ];

    const result = await runCommand('wasm-pack', args);

    if (result.success) {
      spinner.succeed(chalk.green('Build successful!'));
      console.log('');

      // Show bundle size
      const pkgDir = path.join(process.cwd(), 'pkg');
      if (fs.existsSync(pkgDir)) {
        const wasmFile = fs.readdirSync(pkgDir).find(f => f.endsWith('.wasm'));
        if (wasmFile) {
          const stats = fs.statSync(path.join(pkgDir, wasmFile));
          const sizeKB = (stats.size / 1024).toFixed(2);
          console.log(chalk.cyan(`📦 Bundle size: ${sizeKB} KB`));
        }
      }
    } else {
      spinner.fail(chalk.red('Build failed!'));
      console.error(result.error);
      process.exit(1);
    }
  } catch (error) {
    spinner.fail(chalk.red('Build failed!'));
    console.error(error);
    process.exit(1);
  }
}

function runCommand(command: string, args: string[]): Promise<{ success: boolean; error?: string }> {
  return new Promise((resolve) => {
    const proc = spawn(command, args, { stdio: 'inherit' });

    proc.on('close', (code) => {
      resolve({
        success: code === 0,
        error: code !== 0 ? `Process exited with code ${code}` : undefined,
      });
    });

    proc.on('error', (error) => {
      resolve({
        success: false,
        error: error.message,
      });
    });
  });
}
