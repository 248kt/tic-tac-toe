export type Player = 'X' | 'O'
export type Cell = Player | null
export type Board = Cell[]

export const EMPTY_BOARD: Board = Array(9).fill(null)

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const

export interface WinInfo {
  winner: Player
  line: readonly [number, number, number]
}

export function getWinner(board: Board): WinInfo | null {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line }
    }
  }
  return null
}

export function isDraw(board: Board): boolean {
  return !getWinner(board) && board.every((c) => c !== null)
}

export type Difficulty = 'easy' | 'medium' | 'hard'

function emptyIndices(board: Board): number[] {
  return board.reduce<number[]>((acc, c, i) => (c === null ? [...acc, i] : acc), [])
}

function minimax(board: Board, current: Player, ai: Player, depth: number): number {
  const win = getWinner(board)
  if (win) return win.winner === ai ? 10 - depth : depth - 10
  const empties = emptyIndices(board)
  if (empties.length === 0) return 0

  const scores = empties.map((i) => {
    board[i] = current
    const score = minimax(board, current === 'X' ? 'O' : 'X', ai, depth + 1)
    board[i] = null
    return score
  })
  return current === ai ? Math.max(...scores) : Math.min(...scores)
}

function bestMove(board: Board, ai: Player): number {
  const empties = emptyIndices(board)
  let best = empties[0]
  let bestScore = -Infinity
  for (const i of empties) {
    board[i] = ai
    const score = minimax(board, ai === 'X' ? 'O' : 'X', ai, 0)
    board[i] = null
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  return best
}

function randomMove(board: Board): number {
  const empties = emptyIndices(board)
  return empties[Math.floor(Math.random() * empties.length)]
}

/** Pick the AI's move. Easy is random, medium mixes in mistakes, hard is perfect play. */
export function aiMove(board: Board, ai: Player, difficulty: Difficulty): number {
  if (difficulty === 'easy') return randomMove(board)
  if (difficulty === 'medium' && Math.random() < 0.35) return randomMove(board)
  return bestMove([...board], ai)
}
