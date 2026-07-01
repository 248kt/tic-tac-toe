import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot,
  Globe,
  Moon,
  Pencil,
  Settings,
  Sun,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { PracticeGame } from './components/PracticeGame'
import { OnlineGame } from './components/OnlineGame'
import { Leaderboard } from './components/Leaderboard'
import { setSoundEnabled, sfx, soundEnabled } from './lib/sfx'
import {
  allPlayers,
  getStats,
  loadStore,
  recordOutcome,
  setActivePlayer,
  type Outcome,
} from './lib/stats'

type Tab = 'online' | 'practice'

const TABS: { id: Tab; label: string; icon: typeof Globe }[] = [
  { id: 'online', label: 'Play online', icon: Globe },
  { id: 'practice', label: 'Practice vs bot', icon: Bot },
]

export default function App() {
  const [store, setStore] = useState(loadStore)
  const [tab, setTab] = useState<Tab>('online')
  const [dark, setDark] = useState(() => localStorage.getItem('ttt-theme') === 'dark')
  const [sound, setSound] = useState(soundEnabled)
  const [showSettings, setShowSettings] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [editingName, setEditingName] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('ttt-theme', dark ? 'dark' : 'light')
  }, [dark])

  const stats = getStats(store, store.activePlayer)

  function handleOutcome(outcome: Outcome) {
    setStore((s) => recordOutcome(s, s.activePlayer, outcome))
  }

  const iconBtn = `flex size-11 cursor-pointer items-center justify-center rounded-full bg-card
    text-ink-soft shadow-sm ring-1 ring-line transition-all hover:scale-105 hover:text-ink active:scale-95`

  return (
    <div className="flex min-h-screen flex-col items-center bg-cream px-4 py-8 transition-colors">
      {/* top-right controls */}
      <div className="fixed top-4 right-4 z-40 flex gap-2">
        <button
          onClick={() => {
            sfx.click()
            setDark((d) => !d)
          }}
          className={iconBtn}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={dark ? 'moon' : 'sun'}
              initial={{ rotate: -60, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 60, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {dark ? <Moon className="size-5" /> : <Sun className="size-5" />}
            </motion.span>
          </AnimatePresence>
        </button>

        <div className="relative">
          <button
            onClick={() => {
              sfx.click()
              setShowSettings((s) => !s)
            }}
            className={iconBtn}
            aria-label="Settings"
          >
            <Settings className="size-5" />
          </button>
          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.12 }}
                className="absolute top-13 right-0 w-56 rounded-2xl bg-card p-3 shadow-lg ring-1 ring-line"
              >
                <p className="mb-2 px-1 text-xs font-extrabold text-ink-soft uppercase">Settings</p>
                <button
                  onClick={() => {
                    const next = !sound
                    setSound(next)
                    setSoundEnabled(next)
                    if (next) sfx.click()
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2
                    py-2 font-bold hover:bg-cream"
                >
                  <span className="flex items-center gap-2">
                    {sound ? (
                      <Volume2 className="size-4.5 text-teal" />
                    ) : (
                      <VolumeX className="size-4.5 text-ink-soft" />
                    )}
                    Sound effects
                  </span>
                  <span
                    className={`relative h-5.5 w-10 rounded-full transition-colors
                      ${sound ? 'bg-teal' : 'bg-line'}`}
                  >
                    <span
                      className={`absolute top-0.5 size-4.5 rounded-full bg-white shadow transition-all
                        ${sound ? 'left-5' : 'left-0.5'}`}
                    />
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <header className="mb-6 text-center">
        <motion.h1
          className="text-5xl font-black tracking-tight"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Tic<span className="text-coral">·</span>Tac
          <span className="text-teal">·</span>Toe
        </motion.h1>
        <p className="mt-2 text-base font-semibold text-ink-soft">
          Play friends online, or warm up against the bot.
        </p>
      </header>

      <div className="w-full max-w-105">
        {/* nickname + leaderboard */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-base font-bold">
            <User className="size-5 text-teal" />
            {editingName ? (
              <input
                autoFocus
                defaultValue={store.activePlayer}
                maxLength={16}
                className="w-32 rounded-lg bg-card px-2 py-1 ring-1 ring-line outline-none"
                onBlur={(e) => {
                  const name = e.target.value.trim() || 'Player'
                  setStore((s) => setActivePlayer(s, name))
                  setEditingName(false)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
              />
            ) : (
              <button
                onClick={() => setEditingName(true)}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg px-1 hover:bg-line/50"
                title="Your nickname — shown to opponents and in chat"
              >
                {store.activePlayer}
                <Pencil className="size-3.5 text-ink-soft" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowLeaderboard(true)}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-card px-4 py-2 text-sm
              font-extrabold shadow-sm ring-1 ring-line transition-transform hover:scale-105 active:scale-95"
          >
            <Trophy className="size-4 text-amber-500" /> Leaderboard
          </button>
        </div>

        {/* online record */}
        <div className="mb-1 grid grid-cols-4 gap-2 text-center">
          {[
            { label: 'Wins', value: stats.wins, color: 'text-teal' },
            { label: 'Losses', value: stats.losses, color: 'text-coral' },
            { label: 'Draws', value: stats.draws, color: 'text-ink-soft' },
            { label: 'Streak', value: stats.currentStreak, color: 'text-amber-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-2xl bg-card py-2.5 shadow-sm ring-1 ring-line">
              <div className={`text-xl font-black ${color}`}>{value}</div>
              <div className="text-[11px] font-bold text-ink-soft uppercase">{label}</div>
            </div>
          ))}
        </div>
        <p className="mb-5 text-center text-xs font-semibold text-ink-soft">
          Online record — practice games aren't counted
        </p>

        {/* mode tabs */}
        <div className="mb-6 flex gap-1 rounded-full bg-card p-1.5 shadow-sm ring-1 ring-line">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                sfx.click()
                setTab(id)
              }}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full
                px-3 py-2.5 text-sm font-extrabold transition-colors
                ${tab === id ? 'bg-coral text-white shadow-sm' : 'text-ink-soft hover:text-ink'}`}
            >
              <Icon className="size-4.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full">
        {tab === 'practice' ? (
          <PracticeGame />
        ) : (
          <OnlineGame myName={store.activePlayer} onOutcome={handleOutcome} />
        )}
      </div>

      <AnimatePresence>
        {showLeaderboard && (
          <Leaderboard
            players={allPlayers(store)}
            activePlayer={store.activePlayer}
            onClose={() => setShowLeaderboard(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
