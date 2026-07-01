import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Copy, Check, DoorOpen, Handshake, Loader2, RotateCcw, Users } from 'lucide-react'
import { Board } from './Board'
import { Chat, type ChatMsg } from './Chat'
import { sfx } from '../lib/sfx'
import { hostRoom, joinRoom, makeCode, type NetMsg, type Session } from '../lib/online'
import {
  EMPTY_BOARD,
  getWinner,
  isDraw,
  type Board as BoardState,
  type Player,
  type WinInfo,
} from '../lib/game'
import type { Outcome } from '../lib/stats'

type Stage = 'idle' | 'waiting' | 'joining' | 'playing'

interface Props {
  myName: string
  onOutcome: (outcome: Outcome) => void
}

export function OnlineGame({ myName, onOutcome }: Props) {
  const [stage, setStage] = useState<Stage>('idle')
  const [roomCode, setRoomCode] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [isHost, setIsHost] = useState(true)

  const [board, setBoard] = useState<BoardState>(EMPTY_BOARD)
  const [winInfo, setWinInfo] = useState<WinInfo | null>(null)
  const [over, setOver] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [turn, setTurn] = useState<Player>('X')
  const [gameIndex, setGameIndex] = useState(0)
  const [oppName, setOppName] = useState('Opponent')
  const [oppLeft, setOppLeft] = useState(false)
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [rematchMine, setRematchMine] = useState(false)
  const [rematchTheirs, setRematchTheirs] = useState(false)

  const session = useRef<Session | null>(null)
  const myMark: Player = isHost ? 'X' : 'O'
  const theirMark: Player = isHost ? 'O' : 'X'

  // Handlers live in refs so PeerJS callbacks always see the latest state.
  const handleMessage = useRef<(m: NetMsg) => void>(() => {})
  const handleClose = useRef<() => void>(() => {})

  handleMessage.current = (m) => {
    if (m.type === 'hello') {
      setOppName(m.name || 'Opponent')
    } else if (m.type === 'chat') {
      setMessages((prev) => [...prev, { me: false, name: m.name || oppName, text: m.text }])
      sfx.chat()
    } else if (m.type === 'move') {
      if (over || turn !== theirMark || board[m.i] !== null) return
      sfx[theirMark === 'X' ? 'placeX' : 'placeO']()
      applyMove(m.i, theirMark)
    } else if (m.type === 'rematch') {
      if (rematchMine) resetGame(gameIndex + 1)
      else setRematchTheirs(true)
    }
  }

  handleClose.current = () => {
    if (stage === 'playing') setOppLeft(true)
  }

  function applyMove(i: number, mark: Player) {
    const next = [...board]
    next[i] = mark
    setBoard(next)
    const win = getWinner(next)
    if (win) {
      setWinInfo(win)
      setOver(true)
      const result: Outcome = win.winner === myMark ? 'win' : 'loss'
      setOutcome(result)
      onOutcome(result)
      if (result === 'win') {
        sfx.win()
        confetti({
          particleCount: 130,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#e76f51', '#f4a261', '#2a9d8f', '#e9c46a'],
        })
      } else {
        sfx.lose()
      }
      return
    }
    if (isDraw(next)) {
      setOver(true)
      setOutcome('draw')
      onOutcome('draw')
      sfx.draw()
      return
    }
    setTurn(mark === 'X' ? 'O' : 'X')
  }

  function resetGame(nextIndex: number) {
    setGameIndex(nextIndex)
    setBoard(EMPTY_BOARD)
    setWinInfo(null)
    setOver(false)
    setOutcome(null)
    setTurn(nextIndex % 2 === 0 ? 'X' : 'O')
    setRematchMine(false)
    setRematchTheirs(false)
  }

  const handlers = () => ({
    onConnect: () => {
      session.current?.send({ type: 'hello', name: myName })
      setStage('playing')
      setError('')
      sfx.join()
    },
    onMessage: (m: NetMsg) => handleMessage.current(m),
    onClose: () => handleClose.current(),
    onError: (msg: string) => {
      setError(msg)
      setStage('idle')
      session.current?.destroy()
      session.current = null
    },
  })

  function createRoom() {
    sfx.click()
    const code = makeCode()
    setRoomCode(code)
    setIsHost(true)
    setError('')
    setStage('waiting')
    session.current = hostRoom(code, handlers())
  }

  function join() {
    const code = joinCode.trim().toUpperCase()
    if (code.length < 4) return
    sfx.click()
    setIsHost(false)
    setError('')
    setStage('joining')
    session.current = joinRoom(code, handlers())
  }

  function leave() {
    session.current?.destroy()
    session.current = null
    setStage('idle')
    setOppLeft(false)
    setMessages([])
    setOppName('Opponent')
    resetGame(0)
  }

  function handlePlay(i: number) {
    if (over || oppLeft || turn !== myMark || board[i]) return
    sfx[myMark === 'X' ? 'placeX' : 'placeO']()
    applyMove(i, myMark)
    session.current?.send({ type: 'move', i })
  }

  function requestRematch() {
    sfx.click()
    session.current?.send({ type: 'rematch' })
    if (rematchTheirs) resetGame(gameIndex + 1)
    else setRematchMine(true)
  }

  function sendChat(text: string) {
    setMessages((prev) => [...prev, { me: true, name: myName, text }])
    session.current?.send({ type: 'chat', name: myName, text })
    sfx.click()
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(roomCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard unavailable — the code is visible to copy manually
    }
  }

  useEffect(() => () => session.current?.destroy(), [])

  /* ------------------------------- lobby ------------------------------- */

  if (stage !== 'playing') {
    return (
      <div className="mx-auto w-full max-w-105">
        <div className="rounded-3xl bg-card p-6 shadow-[0_2px_10px_rgba(61,51,48,0.07)] ring-1 ring-line">
          <h2 className="mb-1 flex items-center gap-2 text-xl font-extrabold">
            <Users className="size-5 text-teal" /> Play a friend online
          </h2>
          <p className="mb-5 text-sm font-semibold text-ink-soft">
            Create a room and share the code, or enter a friend's code to join.
          </p>

          {stage === 'idle' && (
            <>
              <button
                onClick={createRoom}
                className="w-full cursor-pointer rounded-full bg-coral px-6 py-3 text-base font-extrabold
                  text-white shadow-md transition-transform hover:scale-[1.02] active:scale-95"
              >
                Create a room
              </button>
              <div className="my-4 flex items-center gap-3 text-xs font-bold text-ink-soft">
                <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
              </div>
              <div className="flex gap-2">
                <input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && join()}
                  placeholder="ROOM CODE"
                  maxLength={4}
                  className="min-w-0 flex-1 rounded-full bg-cream px-5 py-3 text-center font-mono text-lg
                    font-extrabold tracking-[0.3em] ring-1 ring-line outline-none placeholder:tracking-normal
                    placeholder:text-sm placeholder:text-ink-soft/70"
                />
                <button
                  onClick={join}
                  disabled={joinCode.trim().length < 4}
                  className="cursor-pointer rounded-full bg-teal px-6 py-3 font-extrabold text-white
                    shadow-md transition-transform enabled:hover:scale-105 enabled:active:scale-95 disabled:opacity-40"
                >
                  Join
                </button>
              </div>
            </>
          )}

          {stage === 'waiting' && (
            <div className="text-center">
              <p className="mb-2 text-sm font-bold text-ink-soft">Share this code with a friend:</p>
              <button
                onClick={copyCode}
                className="mx-auto mb-3 flex cursor-pointer items-center gap-3 rounded-2xl bg-cream
                  px-6 py-3 font-mono text-4xl font-black tracking-[0.25em] ring-1 ring-line
                  transition-transform hover:scale-105"
              >
                {roomCode}
                {copied ? (
                  <Check className="size-5 text-teal" />
                ) : (
                  <Copy className="size-5 text-ink-soft" />
                )}
              </button>
              <p className="mb-4 flex items-center justify-center gap-2 text-sm font-semibold text-ink-soft">
                <Loader2 className="size-4 animate-spin" /> Waiting for an opponent…
              </p>
              <button
                onClick={leave}
                className="cursor-pointer text-sm font-bold text-coral hover:underline"
              >
                Cancel
              </button>
            </div>
          )}

          {stage === 'joining' && (
            <div className="py-4 text-center">
              <p className="flex items-center justify-center gap-2 font-semibold text-ink-soft">
                <Loader2 className="size-4 animate-spin" /> Connecting to room {joinCode}…
              </p>
              <button
                onClick={leave}
                className="mt-4 cursor-pointer text-sm font-bold text-coral hover:underline"
              >
                Cancel
              </button>
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-xl bg-coral/10 px-4 py-2 text-center text-sm font-bold text-coral">
              {error}
            </p>
          )}
        </div>
      </div>
    )
  }

  /* ------------------------------- in game ------------------------------- */

  const statusText = oppLeft
    ? `${oppName} left the game`
    : over
      ? outcome === 'win'
        ? 'You win! 🎉'
        : outcome === 'loss'
          ? `${oppName} wins this one`
          : "It's a draw 🤝"
      : turn === myMark
        ? 'Your turn'
        : `${oppName}'s turn…`

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center">
      <div className="w-full max-w-105">
        <div className="mb-4 flex items-center justify-between text-sm font-bold">
          <span>
            <span className="text-coral">{isHost ? myName : oppName}</span>
            <span className="text-ink-soft"> (X) vs </span>
            <span className="text-teal">{isHost ? oppName : myName}</span>
            <span className="text-ink-soft"> (O)</span>
          </span>
          <button
            onClick={leave}
            className="flex cursor-pointer items-center gap-1 text-ink-soft hover:text-coral"
          >
            <DoorOpen className="size-4" /> Leave
          </button>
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

        <Board
          board={board}
          winInfo={winInfo}
          disabled={over || oppLeft || turn !== myMark}
          onPlay={handlePlay}
        />

        {over && !oppLeft && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={requestRematch}
              disabled={rematchMine}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-coral px-6 py-3
                text-base font-extrabold text-white shadow-md transition-transform
                enabled:hover:scale-105 enabled:active:scale-95 disabled:opacity-60"
            >
              {rematchMine ? (
                <>
                  <Loader2 className="size-4.5 animate-spin" /> Waiting for {oppName}…
                </>
              ) : rematchTheirs ? (
                <>
                  <Handshake className="size-4.5" /> Accept rematch
                </>
              ) : (
                <>
                  <RotateCcw className="size-4.5" /> Rematch
                </>
              )}
            </button>
          </div>
        )}

      </div>

      <Chat messages={messages} disabled={oppLeft} onSend={sendChat} />
    </div>
  )
}
