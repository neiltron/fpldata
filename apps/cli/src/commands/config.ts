import { Command } from 'commander';
import chalk from 'chalk';
import { ConfigManager } from '@neiltron/fpldata-core';
import Table from 'cli-table3';

export function configCommand(program: Command, config: ConfigManager) {
  const cmd = program
    .command('config')
    .description('View and manage configuration');

  cmd
    .command('show')
    .description('Show current configuration')
    .action(() => {
      const table = new Table({
        head: [chalk.cyan('Setting'), chalk.cyan('Value')],
        colWidths: [25, 50]
      });

      table.push(
        ['Data Directory', config.dataDir],
        ['Current Season', config.currentSeason],
        ['Data Season Format', config.dataSeason],
        ['League ID', config.leagueId.toString()],
        ['FPL API URL', config.fplApiUrl],
        ['PocketBase URL', config.pocketbaseUrl]
      );

      console.log(chalk.green('\n📋 Current Configuration:\n'));
      console.log(table.toString());
    });

  cmd
    .command('set <key> <value>')
    .description('Set a configuration value')
    .action((key: string, value: string) => {
      switch (key) {
        case 'season':
          config.updateSeason(value);
          console.log(chalk.green(`✅ Updated season to ${value}`));
          break;
        case 'league':
          config.updateConfig({ leagueId: parseInt(value) });
          console.log(chalk.green(`✅ Updated league ID to ${value}`));
          break;
        case 'pocketbase':
          config.updateConfig({ pocketbaseUrl: value });
          console.log(chalk.green(`✅ Updated PocketBase URL to ${value}`));
          break;
        default:
          console.error(chalk.red(`❌ Unknown configuration key: ${key}`));
          console.log(chalk.yellow('Available keys: season, league, pocketbase'));
      }
    });

  cmd
    .command('paths')
    .description('Show data paths')
    .action(() => {
      const table = new Table({
        head: [chalk.cyan('Path Type'), chalk.cyan('Location')],
        colWidths: [25, 70]
      });

      table.push(
        ['Players Data', config.getPlayersPath()],
        ['Teams Data', config.getTeamsPath()],
        ['Fixtures Data', config.getFixturesPath()],
        ['Gameweek Data', config.getDataPath('gws')],
        ['League Managers', config.getLeagueManagersPath()],
        ['Team Data (example)', config.getTeamPath('123456')]
      );

      console.log(chalk.green('\n📁 Data Paths:\n'));
      console.log(table.toString());
    });
}