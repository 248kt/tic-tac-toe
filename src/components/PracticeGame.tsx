import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, Bot } from 'lucide-react'
import { Board } from './Board'
import { sfx } from '../lib/sfx'
import {
  EMPTY_BOARD,
  aiMove,
  getWinner,
  isDraw,
  type Board as BoardState,
  type Difficulty,
  type WinInfo,
} from '../lib/game'

const HUMAN = 'X'
const AI = 'O'

type Result = 'win' | 'loss' | 'draw'

export function PracticeGame() {
  const [board, setBoard] = useState<BoardState>(EMPTY_BOARD)
  const [winInfo, setWinInfo] = useState<WinInfo | null>(null)
  const [outcome, setOutcome] = useState<Result | null>(null)
  const [over, setOver] = useState(false)
  const [humanTurn, setHumanTurn] = useState(true)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const aiTimer = useRef<number | undefined>(undefined)

  function applyMove(next: BoardState) {
    setBoard(next)
    const win = getWinner(next)
    if (win) {
      setWinInfo(win)
      setOver(true)
      const result = win.winner === HUMAN ? 'win' : 'loss'
      setOutcome(result)
      if (result === 'win') sfx.win()
      else sfx.lose()
      return true
    }
    if (isDraw(next)) {
      setOver(true)
      setOutcome('draw')
      sfx.draw()
      return true
    }
    return false
  }

  function handlePlay(i: number) {
    if (over || !humanTurn || board[i]) return
    sfx.placeX()
    const next = [...board]
    next[i] = HUMAN
    if (applyMove(next)) return
    setHumanTurn(false)
    aiTimer.current = window.setTimeout(() => {
      const move = aiMove(next, AI, difficulty)
      const after = [...next]
      after[move] = AI
      sfx.placeO()
      if (!applyMove(after)) setHumanTurn(true)
    }, 550)
  }

  function newGame(aiStarts = false) {
    window.clearTimeout(aiTimer.current)
    setBoard(EMPTY_BOARD)
    setWinInfo(null)
    setOutcome(null)
    setOver(false)
    setHumanTurn(!aiStarts)
    if (aiStarts) {
      aiTimer.current = window.setTimeout(() => {
        setBoard((b) => {
          const move = aiMove(b, AI, difficulty)
          const next = [...b]
          next[move] = AI
          sfx.placeO()
          return next
        })
        setHumanTurn(true)
      }, 550)
    }
  }

  useEffect(() => () => window.clearTimeout(aiTimer.current), [])

  const statusText = over
    ? outcome === 'win'
      ? 'You win! 🎉'
      : outcome === 'loss'
        ? 'The bot got you 🤖'
        : "It's a draw 🤝"
    : humanTurn
      ? 'Your turn'
      : 'Bot is thinking…'

  return (
    <div className="mx-auto w-full max-w-105">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-bold text-ink-soft">Practice — results aren't recorded</p>
        <div className="flex items-center gap-1.5 text-sm font-bold">
          <Bot className="size-4.5 text-coral" />
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="cursor-pointer rounded-lg bg-card px-2 py-1 font-bold ring-1 ring-line outline-none"
            aria-label="Difficulty"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      <div className="mb-4 h-8 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={statusText}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="text-xl font-extrabold"
          >
            {statusText}
          </motion.p>
        </AnimatePresence>
      </div>

      <Board board={board} winInfo={winInfo} disabled={over || !humanTurn} onPlay={handlePlay} />

      <div className="mt-6 flex justify-center">
        <button
          onClick={() => newGame(outcome === 'loss')}
          className="flex cursor-pointer items-center gap-2 rounded-full bg-coral px-6 py-3
            text-base font-extrabold text-white shadow-md transition-transform hover:scale-105 active:scale-95"
        >
          <RotateCcw className="size-4.5" /> New game
        </button>
      </div>
    </div>
  )
}
