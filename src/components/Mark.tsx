import { motion } from 'framer-motion'

const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (delay: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { delay, duration: 0.35, ease: 'easeOut' as const },
      opacity: { delay, duration: 0.05 },
    },
  }),
}

export function XMark({ dim = false }: { dim?: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className={`h-3/5 w-3/5 ${dim ? 'opacity-30' : ''}`}
      initial="hidden"
      animate="visible"
    >
      <motion.line
        x1="22" y1="22" x2="78" y2="78"
        stroke="var(--color-coral)" strokeWidth="12" strokeLinecap="round"
        variants={draw} custom={0}
      />
      <motion.line
        x1="78" y1="22" x2="22" y2="78"
        stroke="var(--color-coral)" strokeWidth="12" strokeLinecap="round"
        variants={draw} custom={0.15}
      />
    </motion.svg>
  )
}

export function OMark({ dim = false }: { dim?: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className={`h-3/5 w-3/5 ${dim ? 'opacity-30' : ''}`}
      initial="hidden"
      animate="visible"
    >
      <motion.circle
        cx="50" cy="50" r="30"
        fill="none" stroke="var(--color-teal)" strokeWidth="12" strokeLinecap="round"
        transform="rotate(-90 50 50)"
        variants={draw} custom={0}
      />
    </motion.svg>
  )
}
