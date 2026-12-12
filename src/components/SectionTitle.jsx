import { motion } from 'framer-motion'

export default function SectionTitle({ kicker, title, light }) {
  return (
    <motion.div
      className={`section-title ${light ? 'section-title--light' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="section-title__kicker">{kicker}</span>
      <h2>{title}</h2>
      <svg className="section-title__flourish" viewBox="0 0 200 20" aria-hidden="true">
        <motion.path
          d="M2 10 Q 50 -4 100 10 T 198 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.3 }}
        />
        <text x="92" y="15" fontSize="12">♥</text>
      </svg>
    </motion.div>
  )
}
