#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { buildCommand } from './commands/build';
import { devCommand } from './commands/dev';
import { newCommand } from './commands/new';
import { compileCommand } from './commands/compile';

const program = new Command();

program
  .name('rustfront')
  .description('RustFront CLI - Compile .rfx files to Rust and WASM')
  .version('0.1.0');

// Build command
program
  .command('build')
  .description('Build the project for production')
  .option('-r, --release', 'Build in release mode')
  .option('-w, --watch', 'Watch for changes')
  .action(buildCommand);

// Dev command
program
  .command('dev')
  .description('Start development server')
  .option('-p, --port <port>', 'Port number', '3000')
  .option('-o, --open', 'Open browser')
  .action(devCommand);

// New project command
program
  .command('new <name>')
  .description('Create a new RustFront project')
  .option('-t, --template <template>', 'Template to use', 'basic')
  .action(newCommand);

// Compile command
program
  .command('compile <file>')
  .description('Compile a .rfx file to Rust')
  .option('-o, --output <file>', 'Output file')
  .option('--check', 'Type check only, do not generate code')
  .action(compileCommand);

// Parse arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
