import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Flame, CalendarDays, X as XIcon, Medal } from 'lucide-react'
import type { PlayerStats } from '../lib/stats'
import { effectiveDailyStreak } from '../lib/stats'

type Tab = 'wins' | 'streaks' | 'daily'

interface Props {
  players: PlayerStats[]
  activePlayer: string
  onClose: () => void
}

const TABS: { id: Tab; label: string; icon: typeof Trophy }[] = [
  { id: 'wins', label: 'All-time wins', icon: Trophy },
  { id: 'streaks', label: 'Best streaks', icon: Flame },
  { id: 'daily', label: 'Daily streaks', icon: CalendarDays },
]

const MEDAL_COLORS = ['text-amber-400', 'text-zinc-400', 'text-amber-700']

export function Leaderboard({ players, activePlayer, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('wins')

  const score = (p: PlayerStats) =>
    tab === 'wins' ? p.wins : tab === 'streaks' ? p.bestStreak : effectiveDailyStreak(p)
  const unit = tab === 'wins' ? 'wins' : tab === 'streaks' ? 'streak' : 'days'

  const ranked = [...players].sort((a, b) => score(b) - score(a)).slice(0, 10)

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-md rounded-3xl bg-card p-6 shadow-xl ring-1 ring-line"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <Trophy className="size-5 text-coral" /> Leaderboard
          </h2>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-ink-soft hover:bg-cream"
            aria-label="Close leaderboard"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div className="mb-4 flex gap-1 rounded-full bg-cream p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full
                px-2 py-1.5 text-xs font-bold transition-colors
                ${tab === id ? 'bg-card text-ink shadow-sm ring-1 ring-line' : 'text-ink-soft'}`}
            >
              <Icon className="size-3.5" /> {label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.ol
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="space-y-1.5"
          >
            {ranked.length === 0 && (
              <p className="py-8 text-center text-sm text-ink-soft">
                No games played yet — go win some!
              </p>
            )}
            {ranked.map((p, i) => (
              <li
                key={p.name}
                className={`flex items-center gap-3 rounded-xl px-3 py-2
                  ${p.name === activePlayer ? 'bg-cream ring-1 ring-line' : ''}`}
              >
                <span className="w-6 text-center">
                  {i < 3 ? (
                    <Medal className={`mx-auto size-4.5 ${MEDAL_COLORS[i]}`} />
                  ) : (
                    <span className="text-sm font-bold text-ink-soft">{i + 1}</span>
                  )}
                </span>
                <span className="flex-1 truncate font-bold">{p.name}</span>
                <span className="text-sm font-extrabold text-coral">
                  {score(p)} <span className="font-semibold text-ink-soft">{unit}</span>
                </span>
              </li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
