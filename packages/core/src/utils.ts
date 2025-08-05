import type { Player, Team } from './types';

export const POSITION_MAP: Record<number, string> = {
  1: 'GK',
  2: 'DEF',
  3: 'MID',
  4: 'FWD'
};

export const CHIP_NAMES: Record<string, string> = {
  'bboost': 'Bench Boost',
  'freehit': 'Free Hit',
  '3xc': 'Triple Captain',
  'wildcard': 'Wildcard'
};

export function getPositionName(elementType: number): string {
  return POSITION_MAP[elementType] || 'Unknown';
}

export function formatPlayerName(player: Player): string {
  return player.web_name || `${player.first_name} ${player.second_name}`;
}

export function formatPrice(price: number): string {
  return `£${(price / 10).toFixed(1)}m`;
}

export function calculateEffectiveOwnership(player: Player, captainPercentage: number = 0): number {
  const ownership = parseFloat(player.selected_by_percent || '0');
  return ownership + (ownership * captainPercentage / 100);
}

export function getDifficultyColor(difficulty: number): string {
  const colors: Record<number, string> = {
    1: '\x1b[32m', // Green (Easy)
    2: '\x1b[92m', // Light Green
    3: '\x1b[33m', // Yellow (Medium)
    4: '\x1b[91m', // Light Red
    5: '\x1b[31m'  // Red (Hard)
  };
  return colors[difficulty] || '\x1b[0m';
}

export function formatDifficulty(difficulty: number): string {
  const color = getDifficultyColor(difficulty);
  return `${color}${difficulty}\x1b[0m`;
}

export function getCurrentGameweek(events: any[]): number {
  const current = events.find(e => e.is_current);
  return current ? current.id : 0;
}

export function getNextGameweek(events: any[]): number {
  const current = events.find(e => e.is_next);
  return current ? current.id : 0;
}

export function isGameweekLive(event: any): boolean {
  return event.is_current && event.finished === false;
}

export function calculateBonusPoints(players: any[]): Map<number, number> {
  // Sort by BPS
  const sorted = [...players].sort((a, b) => b.bps - a.bps);
  const bonusMap = new Map<number, number>();
  
  if (sorted.length === 0) return bonusMap;
  
  // Award 3 points to highest BPS
  let currentBonus = 3;
  let currentBps = sorted[0].bps;
  let playersWithBonus = 0;
  
  for (const player of sorted) {
    if (player.bps < currentBps && playersWithBonus >= 1) {
      currentBonus--;
      currentBps = player.bps;
      playersWithBonus = 0;
    }
    
    if (currentBonus > 0 && player.bps > 0) {
      bonusMap.set(player.id, currentBonus);
      playersWithBonus++;
    }
    
    if (currentBonus === 0) break;
  }
  
  return bonusMap;
}

export function parseKickoffTime(kickoffTime: string): Date {
  return new Date(kickoffTime);
}

export function formatKickoffTime(kickoffTime: string): string {
  const date = parseKickoffTime(kickoffTime);
  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

export function groupBy<T, K extends keyof any>(
  array: T[],
  getKey: (item: T) => K
): Record<K, T[]> {
  return array.reduce((result, item) => {
    const key = getKey(item);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
    return result;
  }, {} as Record<K, T[]>);
}