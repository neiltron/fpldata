import { Database } from 'duckdb-async';
import { ConfigManager } from './config';
import type { Player, Team, Fixture } from './types';

export class FPLDatabase {
  private db: Database;
  private config: ConfigManager;

  constructor(config: ConfigManager) {
    this.config = config;
    this.db = Database.create(':memory:');
  }

  async initialize(): Promise<void> {
    await this.loadPlayers();
    await this.loadTeams();
    await this.loadFixtures();
  }

  async loadPlayers(): Promise<void> {
    const playersPath = this.config.getPlayersPath();
    await this.db.run(`
      CREATE TABLE IF NOT EXISTS players AS
      SELECT * FROM read_csv_auto('${playersPath}')
    `);
  }

  async loadTeams(): Promise<void> {
    const teamsPath = this.config.getTeamsPath();
    await this.db.run(`
      CREATE TABLE IF NOT EXISTS teams AS
      SELECT * FROM read_csv_auto('${teamsPath}')
    `);
  }

  async loadFixtures(): Promise<void> {
    const fixturesPath = this.config.getFixturesPath();
    await this.db.run(`
      CREATE TABLE IF NOT EXISTS fixtures AS
      SELECT * FROM read_csv_auto('${fixturesPath}')
    `);
  }

  async loadGameweek(gw: number): Promise<void> {
    const gwPath = this.config.getGWPath(gw);
    await this.db.run(`
      CREATE TABLE IF NOT EXISTS gw${gw} AS
      SELECT * FROM read_csv_auto('${gwPath}')
    `);
  }

  async loadMergedGameweeks(): Promise<void> {
    const mergedPath = this.config.getMergedGWPath();
    await this.db.run(`
      CREATE TABLE IF NOT EXISTS merged_gw AS
      SELECT * FROM read_csv_auto('${mergedPath}')
    `);
  }

  async loadManagerPicks(teamId: number | string, gw: number): Promise<void> {
    const picksPath = this.config.getTeamPath(teamId, `picks_${gw}.csv`);
    await this.db.run(`
      CREATE TABLE IF NOT EXISTS picks_${teamId}_${gw} AS
      SELECT * FROM read_csv_auto('${picksPath}')
    `);
  }

  async getPlayer(id: number): Promise<Player | null> {
    const result = await this.db.all(`
      SELECT * FROM players WHERE id = ?
    `, id);
    return result[0] as Player || null;
  }

  async getPlayerByName(name: string): Promise<Player[]> {
    const result = await this.db.all(`
      SELECT * FROM players 
      WHERE LOWER(first_name || ' ' || second_name) LIKE LOWER('%' || ? || '%')
      OR LOWER(web_name) LIKE LOWER('%' || ? || '%')
    `, name, name);
    return result as Player[];
  }

  async getTeam(id: number): Promise<Team | null> {
    const result = await this.db.all(`
      SELECT * FROM teams WHERE id = ?
    `, id);
    return result[0] as Team || null;
  }

  async getFixturesByGameweek(gw: number): Promise<Fixture[]> {
    const result = await this.db.all(`
      SELECT * FROM fixtures WHERE event = ?
    `, gw);
    return result as Fixture[];
  }

  async getPlayerGameweekData(playerId: number, gw: number): Promise<any> {
    const result = await this.db.all(`
      SELECT * FROM gw${gw} WHERE element = ?
    `, playerId);
    return result[0] || null;
  }

  async getPlayerPointsHistory(playerId: number): Promise<any[]> {
    const result = await this.db.all(`
      SELECT GW, total_points, minutes, goals_scored, assists, clean_sheets, bonus
      FROM merged_gw 
      WHERE element = ?
      ORDER BY GW
    `, playerId);
    return result;
  }

  async getTopPlayersByPosition(position: number, limit: number = 10): Promise<Player[]> {
    const result = await this.db.all(`
      SELECT * FROM players 
      WHERE element_type = ?
      ORDER BY total_points DESC
      LIMIT ?
    `, position, limit);
    return result as Player[];
  }

  async getPlayersByTeam(teamId: number): Promise<Player[]> {
    const result = await this.db.all(`
      SELECT * FROM players WHERE team = ?
    `, teamId);
    return result as Player[];
  }

  async query(sql: string, ...params: any[]): Promise<any[]> {
    return await this.db.all(sql, ...params);
  }

  async close(): Promise<void> {
    await this.db.close();
  }
}