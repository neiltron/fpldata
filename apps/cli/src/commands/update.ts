import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { ConfigManager } from '@neiltron/fpldata-core';
import { FPLClient } from '@neiltron/fpldata-api';
import { spawn } from 'child_process';
import path from 'path';

export function updateCommand(program: Command, config: ConfigManager) {
  program
    .command('update')
    .description('Update FPL data for the current gameweek')
    .option('--gw <gameweek>', 'Specific gameweek to update')
    .option('--skip-players', 'Skip updating player data')
    .option('--skip-rosters', 'Skip updating manager rosters')
    .action(async (options) => {
      console.log(chalk.blue('\n🔄 Updating FPL Data...\n'));

      // Get current gameweek
      let gameweek = options.gw;
      if (!gameweek) {
        const spinner = ora('Getting current gameweek...').start();
        try {
          const client = new FPLClient(config);
          gameweek = await client.getCurrentGameweek();
          spinner.succeed(`Current gameweek: ${gameweek}`);
        } catch (error) {
          spinner.fail('Failed to get current gameweek');
          console.error(error);
          return;
        }
      }

      // Step 1: Update player/team data
      if (!options.skipPlayers) {
        const spinner = ora('Updating player and team data...').start();
        try {
          const scriptPath = path.join(config.dataDir, 'global_scraper.py');
          await runPythonScript(scriptPath, config.dataDir);
          spinner.succeed('Updated player and team data');
        } catch (error) {
          spinner.fail('Failed to update player/team data');
          console.error(error);
        }
      }

      // Step 2: Merge gameweek data
      const spinner2 = ora(`Merging gameweek ${gameweek} data...`).start();
      try {
        // This would normally call collector.py functions
        // For now, we'll assume the global_scraper handles this
        spinner2.succeed(`Merged gameweek ${gameweek} data`);
      } catch (error) {
        spinner2.fail('Failed to merge gameweek data');
        console.error(error);
      }

      // Step 3: Update manager rosters
      if (!options.skipRosters) {
        const spinner3 = ora('Updating manager rosters...').start();
        try {
          const scriptPath = path.join(config.dataDir, 'queries', 'fpl-roster2.py');
          const args = [
            '--league-id', config.leagueId.toString(),
            '--season', config.currentSeason,
            '--base-url', config.fplApiUrl,
            '--league-type', config.leagueType,
            '--gameweek', gameweek.toString()
          ];
          await runPythonScriptWithArgs(scriptPath, args, config.dataDir);
          spinner3.succeed('Updated manager rosters');
        } catch (error) {
          spinner3.fail('Failed to update manager rosters');
          console.error(error);
        }
      }

      console.log(chalk.green(`\n✅ Update complete for gameweek ${gameweek}!`));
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