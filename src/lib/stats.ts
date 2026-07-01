export type Outcome = 'win' | 'loss' | 'draw'

export interface PlayerStats {
  name: string
  wins: number
  losses: number
  draws: number
  currentStreak: number
  bestStreak: number
  dailyStreak: number
  bestDailyStreak: number
  lastPlayedDay: string | null
  lastWinDay: string | null
}

interface Store {
  players: Record<string, PlayerStats>
  activePlayer: string
}

const KEY = 'ttt-stats-v1'

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function yesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

function freshStats(name: string): PlayerStats {
  return {
    name,
    wins: 0,
    losses: 0,
    draws: 0,
    currentStreak: 0,
    bestStreak: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastPlayedDay: null,
    lastWinDay: null,
  }
}

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Store
  } catch {
    // corrupted storage — start fresh
  }
  return { players: {}, activePlayer: 'Player' }
}

function saveStore(store: Store) {
  localStorage.setItem(KEY, JSON.stringify(store))
}

export function getStats(store: Store, name: string): PlayerStats {
  return store.players[name] ?? freshStats(name)
}

export function setActivePlayer(store: Store, name: string): Store {
  const next: Store = {
    ...store,
    activePlayer: name,
    players: { ...store.players, [name]: getStats(store, name) },
  }
  saveStore(next)
  return next
}

export function recordOutcome(store: Store, name: string, outcome: Outcome): Store {
  const s = { ...getStats(store, name) }
  const day = today()

  if (outcome === 'win') {
    s.wins += 1
    s.currentStreak += 1
    s.bestStreak = Math.max(s.bestStreak, s.currentStreak)
    // daily streak: consecutive calendar days with at least one win
    if (s.lastWinDay !== day) {
      s.dailyStreak = s.lastWinDay === yesterday() ? s.dailyStreak + 1 : 1
      s.bestDailyStreak = Math.max(s.bestDailyStreak, s.dailyStreak)
      s.lastWinDay = day
    }
  } else if (outcome === 'loss') {
    s.losses += 1
    s.currentStreak = 0
  } else {
    s.draws += 1
  }
  s.lastPlayedDay = day

  const next: Store = { ...store, players: { ...store.players, [name]: s } }
  saveStore(next)
  return next
}

/** Daily streak lapses if the player hasn't won since yesterday. */
export function effectiveDailyStreak(s: PlayerStats): number {
  if (!s.lastWinDay) return 0
  return s.lastWinDay === today() || s.lastWinDay === yesterday() ? s.dailyStreak : 0
}

export function allPlayers(store: Store): PlayerStats[] {
  return Object.values(store.players)
}
