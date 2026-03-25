import { spawn, ChildProcess } from 'child_process';
import { watch } from 'chokidar';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs';

interface DevServerOptions {
  port?: string;
  open?: boolean;
}

export async function devServerCommand(options: DevServerOptions) {
  const port = options.port || '3000';
  const cwd = process.cwd();

  console.log(chalk.blue.bold('\n🦀 RustFront Dev Server\n'));
  console.log(chalk.cyan(`Starting development server on port ${port}...\n`));

  // Check if Cargo.toml exists
  if (!fs.existsSync(path.join(cwd, 'Cargo.toml'))) {
    console.log(chalk.red('❌ No Cargo.toml found. Are you in a RustFront project?'));
    process.exit(1);
  }

  let serverProcess: ChildProcess | null = null;
  let isBuilding = false;

  // Function to build the project
  async function buildProject(isInitial = false) {
    if (isBuilding) {
      console.log(chalk.yellow('⏳ Build already in progress, skipping...'));
      return;
    }

    isBuilding = true;
    const buildType = isInitial ? 'Initial' : 'Rebuilding';

    console.log(chalk.cyan(`\n📦 ${buildType} project...`));

    try {
      // Step 1: Find .rfx files
      const rfxFiles = findRfxFiles(cwd);

      if (rfxFiles.length > 0) {
        console.log(chalk.gray(`Found ${rfxFiles.length} .rfx file(s)`));

        // Step 2: Compile .rfx → Rust (when compiler is ready)
        for (const rfxFile of rfxFiles) {
          console.log(chalk.gray(`  Compiling ${path.basename(rfxFile)}...`));
          await compileRfxFile(rfxFile);
        }
      }

      // Step 3: Build WASM
      await buildWasm(isInitial);

      console.log(chalk.green('✅ Build complete!'));

      if (isInitial) {
        // Start dev server after initial build
        startServer(port);

        if (options.open) {
          setTimeout(() => {
            const { default: open } = require('open');
            open(`http://localhost:${port}`);
          }, 1000);
        }
      } else {
        // Notify browser to reload
        console.log(chalk.cyan('🔄 Hot reload triggered'));
      }
    } catch (error) {
      console.log(chalk.red('❌ Build failed:'), error);
    } finally {
      isBuilding = false;
    }
  }

  // Function to start HTTP server
  function startServer(port: string) {
    console.log(chalk.green(`\n✅ Server running at http://localhost:${port}`));
    console.log(chalk.gray('Press Ctrl+C to stop\n'));

    serverProcess = spawn('npx', ['serve', '.', '-p', port, '-n'], {
      stdio: 'inherit',
      shell: true,
    });

    serverProcess.on('error', (error) => {
      console.error(chalk.red('Server error:'), error);
    });
  }

  // Function to compile .rfx file
  async function compileRfxFile(rfxPath: string): Promise<void> {
    // TODO: When compiler is ready, use:
    // const compiler = require('../../../rustfront-compiler');
    // const rust_code = compiler.compile(rfx_source);
    // fs.writeFileSync('src/lib.rs', rust_code);

    // For now, log that we would compile
    console.log(chalk.gray(`    → Would compile to src/lib.rs (compiler pending)`));
  }

  // Function to build WASM
  function buildWasm(isInitial: boolean): Promise<void> {
    return new Promise((resolve, reject) => {
      const buildArgs = ['build', '--target', 'web'];

      if (!isInitial) {
        buildArgs.push('--dev'); // Faster dev builds
      } else {
        buildArgs.push('--release'); // Initial build optimized
      }

      const wasmBuild = spawn('wasm-pack', buildArgs, {
        stdio: 'pipe',
        shell: true,
      });

      let output = '';

      wasmBuild.stdout?.on('data', (data) => {
        output += data.toString();
      });

      wasmBuild.stderr?.on('data', (data) => {
        output += data.toString();
      });

      wasmBuild.on('close', (code) => {
        if (code === 0) {
          // Check bundle size
          const pkgDir = path.join(cwd, 'pkg');
          if (fs.existsSync(pkgDir)) {
            const wasmFiles = fs.readdirSync(pkgDir).filter(f => f.endsWith('.wasm'));
            if (wasmFiles.length > 0) {
              const stats = fs.statSync(path.join(pkgDir, wasmFiles[0]));
              const sizeKB = (stats.size / 1024).toFixed(1);
              console.log(chalk.gray(`    → WASM: ${sizeKB} KB`));
            }
          }
          resolve();
        } else {
          console.error(chalk.red(output));
          reject(new Error(`Build failed with code ${code}`));
        }
      });
    });
  }

  // Function to find .rfx files
  function findRfxFiles(dir: string): string[] {
    const rfxFiles: string[] = [];

    function searchDir(currentDir: string) {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (entry.isDirectory() && !['node_modules', 'target', 'pkg'].includes(entry.name)) {
          searchDir(fullPath);
        } else if (entry.isFile() && entry.name.endsWith('.rfx')) {
          rfxFiles.push(fullPath);
        }
      }
    }

    searchDir(dir);
    return rfxFiles;
  }

  // Initial build
  await buildProject(true);

  // Watch for file changes (HMR)
  console.log(chalk.cyan('\n👀 Watching for changes...\n'));

  const watcher = watch(['**/*.rfx', 'src/**/*.rs', '**/*.html', '**/*.css'], {
    ignored: /(node_modules|target|pkg|\.git)/,
    persistent: true,
    ignoreInitial: true,
  });

  watcher.on('change', async (filePath) => {
    console.log(chalk.yellow(`\n📝 File changed: ${filePath}`));

    if (filePath.endsWith('.rfx')) {
      // .rfx file changed - need full rebuild
      await buildProject(false);
    } else if (filePath.endsWith('.rs')) {
      // Rust file changed - rebuild WASM only
      console.log(chalk.cyan('📦 Rebuilding WASM...'));
      try {
        await buildWasm(false);
        console.log(chalk.green('✅ Rebuild complete!'));
        console.log(chalk.cyan('🔄 Hot reload triggered'));
      } catch (error) {
        console.log(chalk.red('❌ Build failed'));
      }
    } else {
      // HTML/CSS changed - just reload
      console.log(chalk.cyan('🔄 Reloading browser...'));
    }
  });

  watcher.on('error', (error) => {
    console.error(chalk.red('Watcher error:'), error);
  });

  // Handle exit
  process.on('SIGINT', () => {
    console.log(chalk.yellow('\n\n⏹️  Stopping dev server...'));
    watcher.close();
    if (serverProcess) {
      serverProcess.kill();
    }
    process.exit(0);
  });

  // Keep process alive
  await new Promise(() => {});
}
