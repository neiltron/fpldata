import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { ConfigManager } from '@neiltron/fpldata-core';
import { FPLClient } from '@neiltron/fpldata-api';
import { spawn } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(spawn);

export function initCommand(program: Command, config: ConfigManager) {
  program
    .command('init')
    .description('Initialize FPL data for a new season')
    .option('--season <season>', 'Season to initialize (e.g., 25_26)')
    .option('--skip-managers', 'Skip fetching league managers')
    .option('--skip-data', 'Skip fetching player/team data')
    .option('--skip-rosters', 'Skip fetching manager rosters')
    .action(async (options) => {
      console.log(chalk.blue('\n🚀 Initializing FPL Data...\n'));

      // Update season if provided
      if (options.season) {
        config.updateSeason(options.season);
        console.log(chalk.green(`✅ Set season to ${options.season}`));
      } else {
        // Try to auto-detect season
        const spinner = ora('Detecting current season...').start();
        try {
          const client = new FPLClient(config);
          const detectedSeason = await client.detectCurrentSeason();
          config.updateSeason(detectedSeason);
          spinner.succeed(`Detected season: ${detectedSeason}`);
        } catch (error) {
          spinner.fail('Could not auto-detect season, using configured default');
        }
      }

      // Create season directories
      const dataPath = config.getDataPath();
      await fs.mkdir(dataPath, { recursive: true });
      await fs.mkdir(path.join(dataPath, 'gws'), { recursive: true });
      await fs.mkdir(path.join(dataPath, 'players'), { recursive: true });
      console.log(chalk.green(`✅ Created season directories`));

      // Step 1: Fetch league managers
      if (!options.skipManagers) {
        const spinner = ora('Fetching league managers...').start();
        try {
          // Run the Python script to fetch managers with dynamic parameters
          const scriptPath = path.join(config.dataDir, 'queries', 'fpl_league_managers.py');
          const args = [
            '--league-id', config.leagueId.toString(),
            '--base-url', config.fplApiUrl,
            '--league-type', config.leagueType,
            '--output', config.getLeagueManagersPath()
          ];
          await runPythonScriptWithArgs(scriptPath, args, config.dataDir);
          spinner.succeed('Fetched league managers');
        } catch (error) {
          spinner.fail('Failed to fetch league managers');
          console.error(error);
        }
      }

      // Step 2: Fetch player/team data
      if (!options.skipData) {
        const spinner = ora('Fetching player and team data...').start();
        try {
          // Run global_scraper.py
          const scriptPath = path.join(config.dataDir, 'global_scraper.py');
          await runPythonScript(scriptPath, config.dataDir);
          spinner.succeed('Fetched player and team data');
        } catch (error) {
          spinner.fail('Failed to fetch player/team data');
          console.error(error);
        }
      }

      // Step 3: Fetch manager rosters
      if (!options.skipRosters) {
        const spinner = ora('Fetching manager rosters...').start();
        try {
          // Run fpl-roster2.py with dynamic parameters
          const scriptPath = path.join(config.dataDir, 'queries', 'fpl-roster2.py');
          const args = [
            '--league-id', config.leagueId.toString(),
            '--season', config.currentSeason,
            '--base-url', config.fplApiUrl,
            '--league-type', config.leagueType
          ];
          await runPythonScriptWithArgs(scriptPath, args, config.dataDir);
          spinner.succeed('Fetched manager rosters');
        } catch (error) {
          spinner.fail('Failed to fetch manager rosters');
          console.error(error);
        }
      }

      console.log(chalk.green('\n✅ Initialization complete!'));
      console.log(chalk.yellow('\nNext steps:'));
      console.log(chalk.cyan('  - Run "fpldata update" each gameweek'));
      console.log(chalk.cyan('  - Run "fpldata live standings" during matches'));
      console.log(chalk.cyan('  - Run "fpldata analyze all" after gameweeks'));
    });
}

async function runPythonScript(scriptPath: string, cwd: string): Promise<void> {
  return runPythonScriptWithArgs(scriptPath, [], cwd);
}

async function runPythonScriptWithArgs(scriptPath: string, args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Use the venv Python interpreter from parent directory
    const venvPython = path.join(cwd, '.venv', 'bin', 'python');
    const pythonProcess = spawn(venvPython, [scriptPath, ...args], { cwd });
    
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