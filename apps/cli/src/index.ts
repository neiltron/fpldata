#!/usr/bin/env bun
import { Command } from 'commander';
import chalk from 'chalk';
import { ConfigManager } from '@neiltron/fpldata-core';
import { configCommand } from './commands/config';
import { initCommand } from './commands/init';
import { updateCommand } from './commands/update';
import { liveCommand } from './commands/live';
import { analyzeCommand } from './commands/analyze';

const program = new Command();

// Check for FPL_DATA_DIR
const dataDir = process.env.FPL_DATA_DIR;
if (!dataDir) {
  console.error(chalk.red('Error: FPL_DATA_DIR environment variable not set'));
  console.error(chalk.yellow('Please set it to your Fantasy-Premier-League2 directory:'));
  console.error(chalk.cyan('export FPL_DATA_DIR=/path/to/Fantasy-Premier-League2'));
  process.exit(1);
}

// Create config manager
const config = new ConfigManager(dataDir);

program
  .name('fpldata')
  .description('Fantasy Premier League data collection and analysis CLI')
  .version('1.0.0');

// Add commands
configCommand(program, config);
initCommand(program, config);
updateCommand(program, config);
liveCommand(program, config);
analyzeCommand(program, config);

// Error handling
program.exitOverride();

try {
  await program.parseAsync(process.argv);
} catch (error: any) {
  if (error.code === 'commander.help') {
    process.exit(0);
  }
  console.error(chalk.red('Error:'), error.message);
  process.exit(1);
}