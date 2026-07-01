import Peer from 'peerjs'
import type { DataConnection } from 'peerjs'

// Namespaced prefix so our room codes don't collide with other PeerJS apps.
const PREFIX = 'ttt-x7-'

export type NetMsg =
  | { type: 'hello'; name: string }
  | { type: 'move'; i: number }
  | { type: 'chat'; name: string; text: string }
  | { type: 'rematch' }

export interface Handlers {
  onConnect: () => void
  onMessage: (msg: NetMsg) => void
  onClose: () => void
  onError: (message: string) => void
}

export interface Session {
  send: (msg: NetMsg) => void
  destroy: () => void
}

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function makeCode(): string {
  return Array.from(
    { length: 4 },
    () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
  ).join('')
}

function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  const type = (err as { type?: string })?.type
  if (type === 'peer-unavailable') return 'Room not found — check the code and try again.'
  if (type === 'unavailable-id') return 'That room code is taken — create a new one.'
  if (type === 'network' || type === 'server-error' || type === 'socket-error')
    return 'Could not reach the matchmaking server. Check your connection.'
  return `Connection error: ${msg}`
}

function wire(conn: DataConnection, h: Handlers) {
  conn.on('open', h.onConnect)
  conn.on('data', (d) => h.onMessage(d as NetMsg))
  conn.on('close', h.onClose)
  conn.on('error', (e) => h.onError(friendlyError(e)))
}

export function hostRoom(code: string, h: Handlers): Session {
  const peer = new Peer(PREFIX + code)
  let conn: DataConnection | null = null
  peer.on('connection', (c) => {
    if (conn) {
      c.close()
      return
    }
    conn = c
    wire(c, h)
  })
  peer.on('error', (e) => h.onError(friendlyError(e)))
  return {
    send: (m) => conn?.send(m),
    destroy: () => peer.destroy(),
  }
}

export function joinRoom(code: string, h: Handlers): Session {
  const peer = new Peer()
  let conn: DataConnection | null = null
  peer.on('open', () => {
    conn = peer.connect(PREFIX + code.trim().toUpperCase(), { reliable: true })
    wire(conn, h)
  })
  peer.on('error', (e) => h.onError(friendlyError(e)))
  return {
    send: (m) => conn?.send(m),
    destroy: () => peer.destroy(),
  }
}
