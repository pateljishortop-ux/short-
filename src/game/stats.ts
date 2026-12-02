export interface PlayerStat {
  wins: number;
  gamesPlayed: number;
}

export type PlayerStatsMap = [PlayerStat, PlayerStat, PlayerStat, PlayerStat];

const STORAGE_KEY = 'ludo3d_player_stats_v1';

export function createEmptyStats(): PlayerStatsMap {
  return [
    { wins: 0, gamesPlayed: 0 },
    { wins: 0, gamesPlayed: 0 },
    { wins: 0, gamesPlayed: 0 },
    { wins: 0, gamesPlayed: 0 },
  ];
}

function sanitizeCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

export function loadStats(): PlayerStatsMap {
  const empty = createEmptyStats();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== 4) return empty;
    return [0, 1, 2, 3].map((idx) => {
      const entry = parsed[idx] as Partial<PlayerStat> | null | undefined;
      const wins = sanitizeCount(entry?.wins);
      const gamesPlayed = Math.max(wins, sanitizeCount(entry?.gamesPlayed));
      return { wins, gamesPlayed };
    }) as PlayerStatsMap;
  } catch {
    return empty;
  }
}

export function saveStats(stats: PlayerStatsMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function recordGameWin(
  stats: PlayerStatsMap,
  winnerIndex: number,
  activePlayers: [boolean, boolean, boolean, boolean] = [true, true, true, true],
): PlayerStatsMap {
  return stats.map((entry, idx) => ({
    wins: idx === winnerIndex ? entry.wins + 1 : entry.wins,
    gamesPlayed: activePlayers[idx] ? entry.gamesPlayed + 1 : entry.gamesPlayed,
  })) as PlayerStatsMap;
}
