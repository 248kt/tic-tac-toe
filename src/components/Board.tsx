import { motion } from 'framer-motion'
import type { Board as BoardState, WinInfo } from '../lib/game'
import { XMark, OMark } from './Mark'

interface Props {
  board: BoardState
  winInfo: WinInfo | null
  disabled: boolean
  onPlay: (index: number) => void
}

// Center of each cell in a 300x300 coordinate space, for the strike line.
function cellCenter(i: number): [number, number] {
  return [(i % 3) * 100 + 50, Math.floor(i / 3) * 100 + 50]
}

export function Board({ board, winInfo, disabled, onPlay }: Props) {
  const [x1, y1] = winInfo ? cellCenter(winInfo.line[0]) : [0, 0]
  const [x2, y2] = winInfo ? cellCenter(winInfo.line[2]) : [0, 0]

  return (
    <div className="relative mx-auto w-full max-w-105">
      <div className="grid grid-cols-3 gap-3">
        {board.map((cell, i) => {
          const inWinLine = winInfo?.line.includes(i) ?? false
          const dimmed = winInfo !== null && !inWinLine
          return (
            <motion.button
              key={i}
              onClick={() => onPlay(i)}
              disabled={disabled || cell !== null}
              whileHover={!disabled && cell === null ? { scale: 1.04 } : undefined}
              whileTap={!disabled && cell === null ? { scale: 0.95 } : undefined}
              className="flex aspect-square items-center justify-center rounded-2xl bg-card
                shadow-[0_2px_10px_rgba(61,51,48,0.07)] ring-1 ring-line
                disabled:cursor-default enabled:cursor-pointer"
              aria-label={`Cell ${i + 1}${cell ? `, ${cell}` : ', empty'}`}
            >
              {cell === 'X' && <XMark dim={dimmed} />}
              {cell === 'O' && <OMark dim={dimmed} />}
            </motion.button>
          )
        })}
      </div>

      {winInfo && (
        <svg viewBox="0 0 300 300" className="pointer-events-none absolute inset-0 h-full w-full">
          <motion.line
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={winInfo.winner === 'X' ? 'var(--color-coral)' : 'var(--color-teal)'}
            strokeWidth="8" strokeLinecap="round" opacity="0.85"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.2 }}
          />
        </svg>
      )}
    </div>
  )
}
