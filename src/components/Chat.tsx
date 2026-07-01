import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Send } from 'lucide-react'

export interface ChatMsg {
  me: boolean
  name: string
  text: string
}

interface Props {
  messages: ChatMsg[]
  disabled: boolean
  onSend: (text: string) => void
}

export function Chat({ messages, disabled, onSend }: Props) {
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  function submit() {
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft('')
  }

  return (
    <div className="flex h-100 w-full flex-col rounded-3xl bg-card shadow-[0_2px_10px_rgba(61,51,48,0.07)] ring-1 ring-line lg:w-80">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <MessageCircle className="size-4.5 text-teal" />
        <span className="font-extrabold">Chat</span>
      </div>

      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <p className="pt-6 text-center text-sm font-semibold text-ink-soft">
            Say hi to your opponent 👋
          </p>
        )}
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col ${m.me ? 'items-end' : 'items-start'}`}
          >
            <span className="px-1 text-[11px] font-bold text-ink-soft">{m.name}</span>
            <span
              className={`max-w-[85%] rounded-2xl px-3 py-1.5 text-sm font-semibold break-words
                ${m.me ? 'rounded-br-sm bg-coral text-white' : 'rounded-bl-sm bg-cream ring-1 ring-line'}`}
            >
              {m.text}
            </span>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2 border-t border-line p-3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          disabled={disabled}
          maxLength={200}
          placeholder={disabled ? 'Chat unavailable' : 'Type a message…'}
          className="min-w-0 flex-1 rounded-full bg-cream px-4 py-2 text-sm font-semibold ring-1 ring-line outline-none placeholder:text-ink-soft/70"
        />
        <button
          onClick={submit}
          disabled={disabled || !draft.trim()}
          aria-label="Send message"
          className="cursor-pointer rounded-full bg-teal p-2.5 text-white shadow-sm transition-transform enabled:hover:scale-105 enabled:active:scale-95 disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </div>
    </div>
  )
}
