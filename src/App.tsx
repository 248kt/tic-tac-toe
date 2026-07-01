import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { RotateCcw, Trophy, Flame, Bot, User, Pencil } from 'lucide-react'
import { Board } from './components/Board'
import { Leaderboard } from './components/Leaderboard'
import {
  EMPTY_BOARD,
  aiMove,
  getWinner,
  isDraw,
  type Board as BoardState,
  type Difficulty,
  type WinInfo,
} from './lib/game'
import {
  allPlayers,
  effectiveDailyStreak,
  getStats,
  loadStore,
  recordOutcome,
  setActivePlayer,
  type Outcome,
} from './lib/stats'

const HUMAN = 'X'
const AI = 'O'

type Phase = 'playing' | 'over'

export default function App() {
  const [store, setStore] = useState(loadStore)
  const [board, setBoard] = useState<BoardState>(EMPTY_BOARD)
  const [winInfo, setWinInfo] = useState<WinInfo | null>(null)
  const [phase, setPhase] = useState<Phase>('playing')
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [humanTurn, setHumanTurn] = useState(true)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [showBoard, setShowBoard] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const aiTimer = useRef<number | undefined>(undefined)

  const stats = getStats(store, store.activePlayer)

  function finishGame(result: Outcome, win: WinInfo | null) {
    setWinInfo(win)
    setPhase('over')
    setOutcome(result)
    setStore((s) => recordOutcome(s, s.activePlayer, result))
    if (result === 'win') {
      confetti({
        particleCount: 120,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#e76f51', '#f4a261', '#2a9d8f', '#e9c46a'],
      })
    }
  }

  function applyMove(next: BoardState) {
    setBoard(next)
    const win = getWinner(next)
    if (win) {
      finishGame(win.winner === HUMAN ? 'win' : 'loss', win)
      return true
    }
    if (isDraw(next)) {
      finishGame('draw', null)
      return true
    }
    return false
  }

  function handlePlay(i: number) {
    if (phase !== 'playing' || !humanTurn || board[i]) return
    const next = [...board]
    next[i] = HUMAN
    if (applyMove(next)) return
    setHumanTurn(false)
    aiTimer.current = window.setTimeout(() => {
      const move = aiMove(next, AI, difficulty)
      const after = [...next]
      after[move] = AI
      if (!applyMove(after)) setHumanTurn(true)
    }, 550)
  }

  function newGame(aiStarts = false) {
    window.clearTimeout(aiTimer.current)
    setBoard(EMPTY_BOARD)
    setWinInfo(null)
    setOutcome(null)
    setPhase('playing')
    setHumanTurn(!aiStarts)
    if (aiStarts) {
      aiTimer.current = window.setTimeout(() => {
        setBoard((b) => {
          const move = aiMove(b, AI, difficulty)
          const next = [...b]
          next[move] = AI
          return next
        })
        setHumanTurn(true)
      }, 550)
    }
  }

  useEffect(() => () => window.clearTimeout(aiTimer.current), [])

  const statusText =
    phase === 'over'
      ? outcome === 'win'
        ? 'You win! 🎉'
        : outcome === 'loss'
          ? 'The bot got you 🤖'
          : "It's a draw 🤝"
      : humanTurn
        ? 'Your turn'
        : 'Bot is thinking…'

  const dailyStreak = effectiveDailyStreak(stats)

  return (
    <div className="flex min-h-screen flex-col items-center bg-cream px-4 py-8">
      <header className="mb-6 text-center">
        <motion.h1
          className="text-4xl font-black tracking-tight"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Tic<span className="text-coral">·</span>Tac
          <span className="text-teal">·</span>Toe
        </motion.h1>
        <p className="mt-1 text-sm font-semibold text-ink-soft">
          You are <span className="font-extrabold text-coral">X</span> — beat the bot!
        </p>
      </header>

      <div className="w-full max-w-90">
        {/* player + controls */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-bold">
            <User className="size-4 text-teal" />
            {editingName ? (
              <input
                autoFocus
                defaultValue={store.activePlayer}
                maxLength={16}
                className="w-28 rounded-lg bg-card px-2 py-0.5 ring-1 ring-line outline-none"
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
                className="flex cursor-pointer items-center gap-1 rounded-lg px-1 hover:bg-line/50"
              >
                {store.activePlayer}
                <Pencil className="size-3 text-ink-soft" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-sm font-bold">
            <Bot className="size-4 text-coral" />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="cursor-pointer rounded-lg bg-card px-2 py-0.5 font-bold ring-1 ring-line outline-none"
              aria-label="Difficulty"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* scoreboard */}
        <div className="mb-4 grid grid-cols-4 gap-2 text-center">
          {[
            { label: 'Wins', value: stats.wins, color: 'text-teal' },
            { label: 'Losses', value: stats.losses, color: 'text-coral' },
            { label: 'Draws', value: stats.draws, color: 'text-ink-soft' },
            { label: 'Streak', value: stats.currentStreak, color: 'text-amber-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-2xl bg-card py-2 shadow-sm ring-1 ring-line">
              <div className={`text-lg font-black ${color}`}>{value}</div>
              <div className="text-[11px] font-bold text-ink-soft uppercase">{label}</div>
            </div>
          ))}
        </div>

        {/* status banner */}
        <div className="mb-4 h-7 text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={statusText}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="text-lg font-extrabold"
            >
              {statusText}
            </motion.p>
          </AnimatePresence>
        </div>

        <Board
          board={board}
          winInfo={winInfo}
          disabled={phase !== 'playing' || !humanTurn}
          onPlay={handlePlay}
        />

        {/* actions */}
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => newGame(outcome === 'loss')}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-coral px-5 py-2.5
              font-extrabold text-white shadow-md transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="size-4" /> New game
          </button>
          <button
            onClick={() => setShowBoard(true)}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-card px-5 py-2.5
              font-extrabold shadow-md ring-1 ring-line transition-transform hover:scale-105 active:scale-95"
          >
            <Trophy className="size-4 text-amber-500" /> Leaderboard
          </button>
        </div>

        {dailyStreak > 0 && (
          <p className="mt-4 flex items-center justify-center gap-1 text-sm font-bold text-ink-soft">
            <Flame className="size-4 text-coral" /> {dailyStreak}-day win streak — keep it going!
          </p>
        )}
      </div>

      <AnimatePresence>
        {showBoard && (
          <Leaderboard
            players={allPlayers(store)}
            activePlayer={store.activePlayer}
            onClose={() => setShowBoard(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
