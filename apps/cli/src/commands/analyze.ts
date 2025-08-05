import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { ConfigManager } from '@neiltron/fpldata-core';
import { spawn } from 'child_process';
import path from 'path';

export function analyzeCommand(program: Command, config: ConfigManager) {
  const cmd = program
    .command('analyze')
    .description('Run analysis scripts for completed gameweeks');

  cmd
    .command('bench')
    .description('Analyze bench points left behind')
    .option('--season <season>', 'Season to analyze (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n🪑 Analyzing bench points...\n'));
      
      const spinner = ora('Running bench analysis...').start();
      try {
        const scriptPath = path.join(config.dataDir, 'queries', 'create_bench_analysis_data.py');
        await runPythonScript(scriptPath, config.dataDir);
        spinner.succeed('Bench analysis complete');
        console.log(chalk.green('✅ Output saved to wrapup/sources/fpl/'));
      } catch (error) {
        spinner.fail('Failed to analyze bench points');
        console.error(error);
      }
    });

  cmd
    .command('captaincy')
    .description('Analyze captain selection performance')
    .option('--season <season>', 'Season to analyze (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n👑 Analyzing captaincy performance...\n'));
      
      const spinner = ora('Running captaincy analysis...').start();
      try {
        const scriptPath = path.join(config.dataDir, 'queries', 'create_captaincy_data.py');
        await runPythonScript(scriptPath, config.dataDir);
        spinner.succeed('Captaincy analysis complete');
        console.log(chalk.green('✅ Output saved to wrapup/sources/fpl/'));
      } catch (error) {
        spinner.fail('Failed to analyze captaincy');
        console.error(error);
      }
    });

  cmd
    .command('transfers')
    .description('Analyze transfer value added')
    .option('--season <season>', 'Season to analyze (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n💱 Analyzing transfer value...\n'));
      
      const spinner = ora('Running transfer analysis...').start();
      try {
        const scriptPath = path.join(config.dataDir, 'queries', 'create_transfer_value_data.py');
        await runPythonScript(scriptPath, config.dataDir);
        spinner.succeed('Transfer analysis complete');
        console.log(chalk.green('✅ Output saved to wrapup/sources/fpl/'));
      } catch (error) {
        spinner.fail('Failed to analyze transfers');
        console.error(error);
      }
    });

  cmd
    .command('gw1-picks')
    .description('Analyze gameweek 1 team selections')
    .option('--season <season>', 'Season to analyze (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n🏁 Analyzing GW1 picks...\n'));
      
      const spinner = ora('Running GW1 picks analysis...').start();
      try {
        const scriptPath = path.join(config.dataDir, 'queries', 'create_gw1_picks_data.py');
        await runPythonScript(scriptPath, config.dataDir);
        spinner.succeed('GW1 picks analysis complete');
        console.log(chalk.green('✅ Output saved to wrapup/sources/fpl/'));
      } catch (error) {
        spinner.fail('Failed to analyze GW1 picks');
        console.error(error);
      }
    });

  cmd
    .command('all')
    .description('Run all analysis scripts')
    .option('--season <season>', 'Season to analyze (defaults to current)')
    .action(async (options) => {
      console.log(chalk.blue('\n📊 Running all analyses...\n'));
      
      const analyses = [
        { name: 'Bench points', script: 'create_bench_analysis_data.py' },
        { name: 'Captaincy', script: 'create_captaincy_data.py' },
        { name: 'Transfer value', script: 'create_transfer_value_data.py' },
        { name: 'GW1 picks', script: 'create_gw1_picks_data.py' }
      ];

      for (const analysis of analyses) {
        const spinner = ora(`Running ${analysis.name} analysis...`).start();
        try {
          const scriptPath = path.join(config.dataDir, 'queries', analysis.script);
          await runPythonScript(scriptPath, config.dataDir);
          spinner.succeed(`${analysis.name} analysis complete`);
        } catch (error) {
          spinner.fail(`Failed to analyze ${analysis.name}`);
          console.error(error);
        }
      }

      console.log(chalk.green('\n✅ All analyses complete!'));
      console.log(chalk.green('📁 Output saved to wrapup/sources/fpl/'));
      console.log(chalk.yellow('\nNext step: Run Evidence.dev to view reports'));
    });

  // Additional analysis commands
  cmd
    .command('captain-picks')
    .description('Show most captained players by gameweek')
    .action(async () => {
      console.log(chalk.blue('\n👑 Analyzing captain picks...\n'));
      
      const scriptPath = path.join(config.dataDir, 'queries', 'captain-picks.py');
      await runPythonScriptInteractive(scriptPath, config.dataDir);
    });

  cmd
    .command('player-buckets')
    .description('Analyze players by price brackets')
    .action(async () => {
      console.log(chalk.blue('\n💰 Analyzing player price buckets...\n'));
      
      const scriptPath = path.join(config.dataDir, 'queries', 'player-buckets.py');
      await runPythonScriptInteractive(scriptPath, config.dataDir);
    });
}

async function runPythonScript(scriptPath: string, cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', [scriptPath], { cwd });
    
    pythonProcess.stdout.on('data', (data) => {
      process.stdout.write(chalk.gray(`  ${data}`));
    });
    
    pythonProcess.stderr.on('data', (data) => {
      process.stderr.write(chalk.red(`  ${data}`));
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Python script exited with code ${code}`));
      }
    });
    
    pythonProcess.on('error', (error) => {
      reject(error);
    });
  });
}

async function runPythonScriptInteractive(scriptPath: string, cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', [scriptPath], { 
      cwd,
      stdio: 'inherit'
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Script exited with code ${code}`));
      }
    });
    
    pythonProcess.on('error', (error) => {
      reject(error);
    });
  });
}