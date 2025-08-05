import { Command } from 'commander';
import chalk from 'chalk';
import { ConfigManager } from '@neiltron/fpldata-core';
import { spawn } from 'child_process';
import path from 'path';

export function liveCommand(program: Command, config: ConfigManager) {
  const cmd = program
    .command('live')
    .description('Run live update scripts during matches');

  cmd
    .command('standings')
    .description('Show live league standings with real-time updates')
    .option('--gw <gameweek>', 'Specific gameweek (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n📊 Starting live standings...\n'));
      console.log(chalk.yellow('Press Ctrl+C to stop\n'));

      const scriptPath = path.join(config.dataDir, 'queries', 'pocketbase-live-table.py');
      const env = { ...process.env };
      
      if (options.gw) {
        env.FPL_GAMEWEEK = options.gw;
      }

      await runPythonScriptInteractive(scriptPath, config.dataDir, env);
    });

  cmd
    .command('events')
    .description('Show live match events as they happen')
    .option('--gw <gameweek>', 'Specific gameweek (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n⚽ Starting live event tracking...\n'));
      console.log(chalk.yellow('Press Ctrl+C to stop\n'));

      const scriptPath = path.join(config.dataDir, 'queries', 'live-event-parsing.ts');
      const env = { ...process.env };
      
      if (options.gw) {
        env.FPL_GAMEWEEK = options.gw;
      }

      await runTypeScriptScript(scriptPath, config.dataDir, env);
    });

  cmd
    .command('sync')
    .description('Sync live data to PocketBase')
    .option('--gw <gameweek>', 'Specific gameweek (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n🔄 Syncing to PocketBase...\n'));

      const scriptPath = path.join(config.dataDir, 'queries', 'pocketbase-updateleague.py');
      const env = { ...process.env };
      
      if (options.gw) {
        env.FPL_GAMEWEEK = options.gw;
      }

      await runPythonScriptInteractive(scriptPath, config.dataDir, env);
    });

  cmd
    .command('table')
    .description('Show simplified live gameweek table')
    .option('--gw <gameweek>', 'Specific gameweek (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n📊 Starting live weekly table...\n'));
      console.log(chalk.yellow('Press Ctrl+C to stop\n'));

      const scriptPath = path.join(config.dataDir, 'queries', 'live-weekly-table.py');
      const env = { ...process.env };
      
      if (options.gw) {
        env.FPL_GAMEWEEK = options.gw;
      }

      await runPythonScriptInteractive(scriptPath, config.dataDir, env);
    });
}

async function runPythonScriptInteractive(scriptPath: string, cwd: string, env?: any): Promise<void> {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', [scriptPath], { 
      cwd, 
      env: { ...process.env, ...env },
      stdio: 'inherit' // This allows the script to control the terminal
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0 || code === null) { // null = killed by signal
        resolve();
      } else {
        reject(new Error(`Script exited with code ${code}`));
      }
    });
    
    pythonProcess.on('error', (error) => {
      reject(error);
    });

    // Handle Ctrl+C gracefully
    process.on('SIGINT', () => {
      pythonProcess.kill('SIGINT');
    });
  });
}

async function runTypeScriptScript(scriptPath: string, cwd: string, env?: any): Promise<void> {
  return new Promise((resolve, reject) => {
    const tsProcess = spawn('bunx', ['ts-node', scriptPath], { 
      cwd, 
      env: { ...process.env, ...env },
      stdio: 'inherit'
    });
    
    tsProcess.on('close', (code) => {
      if (code === 0 || code === null) {
        resolve();
      } else {
        reject(new Error(`Script exited with code ${code}`));
      }
    });
    
    tsProcess.on('error', (error) => {
      reject(error);
    });

    // Handle Ctrl+C gracefully
    process.on('SIGINT', () => {
      tsProcess.kill('SIGINT');
    });
  });
}