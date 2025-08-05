import { ConfigManager } from '@neiltron/fpldata-core';

export interface PocketBaseRecord {
  id?: string;
  created?: string;
  updated?: string;
  collectionId?: string;
  collectionName?: string;
}

export interface LiveStanding extends PocketBaseRecord {
  entry: number;
  team_name: string;
  player_name: string;
  gw_points: number;
  gw_rank: number;
  total_points: number;
  overall_rank: number;
  captain_id: number;
  captain_name: string;
  captain_points: number;
  vice_captain_id: number;
  vice_captain_name: string;
  vice_captain_points: number;
  bench_points: number;
  active_chip: string | null;
  gameweek: number;
  league_id: number;
}

export interface PlayerStat extends PocketBaseRecord {
  player_id: number;
  player_name: string;
  team_id: number;
  team_name: string;
  position: string;
  minutes: number;
  goals: number;
  assists: number;
  clean_sheets: number;
  saves: number;
  bonus: number;
  bps: number;
  total_points: number;
  fixture_id: number;
  gameweek: number;
  is_home: boolean;
  opponent_team_id: number;
  opponent_team_name: string;
}

export interface ListResult<T> {
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  items: T[];
}

export class PocketBaseClient {
  private config: ConfigManager;
  private baseUrl: string;

  constructor(config: ConfigManager) {
    this.config = config;
    this.baseUrl = config.pocketbaseUrl;
  }

  private async fetch<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseUrl}/api${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`PocketBase error: ${response.status} ${error}`);
    }

    return response.json();
  }

  async createRecord<T extends PocketBaseRecord>(
    collection: string,
    data: Omit<T, keyof PocketBaseRecord>
  ): Promise<T> {
    return this.fetch<T>(`/collections/${collection}/records`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRecord<T extends PocketBaseRecord>(
    collection: string,
    id: string,
    data: Partial<Omit<T, keyof PocketBaseRecord>>
  ): Promise<T> {
    return this.fetch<T>(`/collections/${collection}/records/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getRecord<T extends PocketBaseRecord>(
    collection: string,
    id: string
  ): Promise<T> {
    return this.fetch<T>(`/collections/${collection}/records/${id}`);
  }

  async listRecords<T extends PocketBaseRecord>(
    collection: string,
    options?: {
      page?: number;
      perPage?: number;
      sort?: string;
      filter?: string;
      expand?: string;
    }
  ): Promise<ListResult<T>> {
    const params = new URLSearchParams();
    
    if (options?.page) params.append('page', options.page.toString());
    if (options?.perPage) params.append('perPage', options.perPage.toString());
    if (options?.sort) params.append('sort', options.sort);
    if (options?.filter) params.append('filter', options.filter);
    if (options?.expand) params.append('expand', options.expand);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    
    return this.fetch<ListResult<T>>(`/collections/${collection}/records${query}`);
  }

  async deleteRecord(collection: string, id: string): Promise<void> {
    await this.fetch(`/collections/${collection}/records/${id}`, {
      method: 'DELETE',
    });
  }

  async upsertRecord<T extends PocketBaseRecord>(
    collection: string,
    data: Omit<T, keyof PocketBaseRecord>,
    uniqueFields: string[]
  ): Promise<T> {
    // Build filter from unique fields
    const filters = uniqueFields.map(field => {
      const value = (data as any)[field];
      return typeof value === 'string' 
        ? `${field}="${value}"`
        : `${field}=${value}`;
    });
    
    const filter = filters.join(' && ');
    
    // Try to find existing record
    const existing = await this.listRecords<T>(collection, {
      filter,
      perPage: 1,
    });
    
    if (existing.items.length > 0) {
      // Update existing record
      return this.updateRecord<T>(collection, existing.items[0].id!, data);
    } else {
      // Create new record
      return this.createRecord<T>(collection, data);
    }
  }

  async updateLiveStandings(standings: Omit<LiveStanding, keyof PocketBaseRecord>[]): Promise<void> {
    // Batch update standings
    for (const standing of standings) {
      await this.upsertRecord<LiveStanding>('live_standings', standing, ['entry', 'gameweek', 'league_id']);
    }
  }

  async updatePlayerStats(stats: Omit<PlayerStat, keyof PocketBaseRecord>[]): Promise<void> {
    // Batch update player stats
    for (const stat of stats) {
      await this.upsertRecord<PlayerStat>('player_stats', stat, ['player_id', 'fixture_id', 'gameweek']);
    }
  }

  async getLiveStandings(leagueId: number, gameweek: number): Promise<LiveStanding[]> {
    const result = await this.listRecords<LiveStanding>('live_standings', {
      filter: `league_id=${leagueId} && gameweek=${gameweek}`,
      sort: '-gw_points',
      perPage: 100,
    });
    
    return result.items;
  }

  async getPlayerStats(gameweek: number): Promise<PlayerStat[]> {
    const result = await this.listRecords<PlayerStat>('player_stats', {
      filter: `gameweek=${gameweek}`,
      perPage: 500,
    });
    
    return result.items;
  }
}