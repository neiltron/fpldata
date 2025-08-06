import { ConfigManager, type Player, type Team, type Fixture, type Manager, type GameweekPicks, type LiveElement, type LeagueStanding, type League } from '@neiltron/fpldata-core';

export interface BootstrapData {
  events: any[];
  game_settings: any;
  phases: any[];
  teams: Team[];
  total_players: number;
  elements: Player[];
  element_types: any[];
}

export interface LeagueData {
  league: League;
  standings: {
    has_next: boolean;
    page: number;
    results: LeagueStanding[];
  };
}

export interface ManagerData {
  id: number;
  joined_time: string;
  started_event: number;
  favourite_team: number;
  player_first_name: string;
  player_last_name: string;
  player_region_id: number;
  player_region_name: string;
  player_region_iso_code_short: string;
  player_region_iso_code_long: string;
  summary_overall_points: number;
  summary_overall_rank: number;
  summary_event_points: number;
  summary_event_rank: number;
  current_event: number;
  leagues: any;
  name: string;
  name_change_blocked: boolean;
  kit: any;
  last_deadline_bank: number;
  last_deadline_value: number;
  last_deadline_total_transfers: number;
}

export interface LiveData {
  elements: LiveElement[];
  fixtures: any[];
}

export interface PlayerHistoryData {
  fixtures: any[];
  history: any[];
  history_past: any[];
}

export class FPLClient {
  private config: ConfigManager;
  private baseUrl: string;

  constructor(config: ConfigManager) {
    this.config = config;
    this.baseUrl = config.fplApiUrl;
  }

  private async fetch<T>(endpoint: string): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`FPL API error: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }

  async getBootstrapData(): Promise<BootstrapData> {
    return this.fetch<BootstrapData>('/bootstrap-static/');
  }

  async getFixtures(event?: number): Promise<Fixture[]> {
    const endpoint = event ? `/fixtures/?event=${event}` : '/fixtures/';
    return this.fetch<Fixture[]>(endpoint);
  }

  async getLeague(leagueId: number, page: number = 1): Promise<LeagueData> {
    const leagueType = this.config.leagueType;
    const endpoint = leagueType === 'h2h' ? 'leagues-h2h' : 'leagues-classic';
    return this.fetch<LeagueData>(`/${endpoint}/${leagueId}/standings/?page_new_entries=1&page_standings=${page}`);
  }

  async getManager(managerId: number): Promise<ManagerData> {
    return this.fetch<ManagerData>(`/entry/${managerId}/`);
  }

  async getManagerHistory(managerId: number): Promise<any> {
    return this.fetch<any>(`/entry/${managerId}/history/`);
  }

  async getManagerPicks(managerId: number, event: number): Promise<GameweekPicks> {
    return this.fetch<GameweekPicks>(`/entry/${managerId}/event/${event}/picks/`);
  }

  async getManagerTransfers(managerId: number): Promise<any[]> {
    return this.fetch<any[]>(`/entry/${managerId}/transfers/`);
  }

  async getLiveData(event: number): Promise<LiveData> {
    return this.fetch<LiveData>(`/event/${event}/live/`);
  }

  async getPlayerData(playerId: number): Promise<PlayerHistoryData> {
    return this.fetch<PlayerHistoryData>(`/element-summary/${playerId}/`);
  }

  async getCurrentGameweek(): Promise<number> {
    const data = await this.getBootstrapData();
    const current = data.events.find(e => e.is_current);
    return current ? current.id : 0;
  }

  async getNextGameweek(): Promise<number> {
    const data = await this.getBootstrapData();
    const next = data.events.find(e => e.is_next);
    return next ? next.id : 0;
  }

  async detectCurrentSeason(): Promise<string> {
    const data = await this.getBootstrapData();
    const events = data.events;
    
    if (events.length > 0) {
      const firstEvent = events[0];
      const deadline = new Date(firstEvent.deadline_time);
      const year = deadline.getFullYear();
      const month = deadline.getMonth();
      
      // If deadline is before July, it's the second half of the season
      if (month < 6) {
        return `${(year - 1).toString().slice(2)}_${year.toString().slice(2)}`;
      } else {
        return `${year.toString().slice(2)}_${(year + 1).toString().slice(2)}`;
      }
    }
    
    // Default to configured season
    return this.config.currentSeason;
  }

  async getAllLeagueManagers(leagueId?: number): Promise<LeagueStanding[]> {
    const id = leagueId || this.config.leagueId;
    const allManagers: LeagueStanding[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const data = await this.getLeague(id, page);
      allManagers.push(...data.standings.results);
      hasMore = data.standings.has_next;
      page++;
    }

    return allManagers;
  }

  async getGameweekDeadline(event: number): Promise<Date> {
    const data = await this.getBootstrapData();
    const gameweek = data.events.find(e => e.id === event);
    
    if (!gameweek) {
      throw new Error(`Gameweek ${event} not found`);
    }
    
    return new Date(gameweek.deadline_time);
  }

  async isGameweekLive(event: number): Promise<boolean> {
    const data = await this.getBootstrapData();
    const gameweek = data.events.find(e => e.id === event);
    
    if (!gameweek) {
      return false;
    }
    
    return gameweek.is_current && !gameweek.finished;
  }
}