import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { fadeInUp } from '../animations/variants'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="text-center max-w-md"
      >
        <p className="font-display text-8xl font-light text-cream-100/10 mb-4">404</p>
        <h1 className="text-2xl font-semibold text-cream-100 mb-2">Page not found</h1>
        <p className="text-cream-400/60 mb-8">
          This page doesn't exist. Try searching for what you need.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="btn-primary">Go home</Link>
          <Link to="/departments" className="btn-secondary">Browse departments</Link>
        </div>
      </motion.div>
    </div>
  )
}
