export type LeagueType = 'classic' | 'h2h';

export interface FPLConfig {
  currentSeason: string; // "25_26" format
  dataSeason: string; // "2025-26" format
  leagueId: number;
  leagueType: LeagueType;
  pocketbaseUrl: string;
  fplApiUrl: string;
  dataDir: string;
}

export class ConfigManager {
  private config: FPLConfig;

  constructor(dataDir?: string) {
    const baseDir = dataDir || process.env.FPL_DATA_DIR || '.';
    
    this.config = {
      currentSeason: process.env.FPL_SEASON || '25_26',
      dataSeason: this.seasonToData(process.env.FPL_SEASON || '25_26'),
      leagueId: parseInt(process.env.FPL_LEAGUE_ID || '712348'),
      leagueType: (process.env.FPL_LEAGUE_TYPE as LeagueType) || 'h2h',
      pocketbaseUrl: process.env.POCKETBASE_URL || 'https://pb.growcup.lol',
      fplApiUrl: process.env.FPL_API_URL || 'https://fantasy.premierleague.com/api',
      dataDir: baseDir
    };
  }

  // Convert "25_26" to "2025-26"
  seasonToData(season: string): string {
    const [start, end] = season.split('_');
    return `20${start}-${end}`;
  }

  // Convert "2025-26" to "25_26"
  dataToSeason(dataSeason: string): string {
    const [start, end] = dataSeason.split('-');
    return `${start.slice(2)}_${end}`;
  }

  getDataPath(subpath?: string): string {
    const base = `${this.config.dataDir}/data/${this.config.dataSeason}`;
    return subpath ? `${base}/${subpath}` : base;
  }

  getTeamPath(teamId: number | string, subpath?: string): string {
    const base = `${this.config.dataDir}/queries/teams/${teamId}/${this.config.currentSeason}`;
    return subpath ? `${base}/${subpath}` : base;
  }

  getGWPath(gw: number): string {
    return this.getDataPath(`gws/gw${gw}.csv`);
  }

  getPlayersPath(): string {
    return this.getDataPath('players_raw.csv');
  }

  getTeamsPath(): string {
    return this.getDataPath('teams.csv');
  }

  getFixturesPath(): string {
    return this.getDataPath('fixtures.csv');
  }

  getMergedGWPath(): string {
    return this.getDataPath('gws/merged_gw.csv');
  }

  getLeagueManagersPath(): string {
    return `${this.config.dataDir}/queries/league_managers.csv`;
  }

  get currentSeason(): string {
    return this.config.currentSeason;
  }

  get dataSeason(): string {
    return this.config.dataSeason;
  }

  get leagueId(): number {
    return this.config.leagueId;
  }

  get pocketbaseUrl(): string {
    return this.config.pocketbaseUrl;
  }

  get fplApiUrl(): string {
    return this.config.fplApiUrl;
  }

  get dataDir(): string {
    return this.config.dataDir;
  }

  get leagueType(): LeagueType {
    return this.config.leagueType;
  }

  updateSeason(season: string): void {
    this.config.currentSeason = season;
    this.config.dataSeason = this.seasonToData(season);
  }

  updateConfig(partial: Partial<FPLConfig>): void {
    this.config = { ...this.config, ...partial };
  }
}