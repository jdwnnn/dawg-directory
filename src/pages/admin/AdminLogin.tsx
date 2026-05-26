import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { GraduationCap, Eye, EyeOff, LogIn } from 'lucide-react'
import { signIn } from '../../services/auth'
import { fadeInUp } from '../../animations/variants'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await signIn(email, password)
      navigate('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-obsidian-950">
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-maroon-700 to-maroon-900 flex items-center justify-center ring-1 ring-white/10">
            <GraduationCap className="w-5 h-5 text-cream-200" />
          </div>
          <div>
            <p className="font-display font-semibold text-cream-100 text-xl leading-none">
              Dawg<span className="text-maroon-500">Directory</span>
            </p>
            <p className="text-xs text-cream-500/50 mt-0.5">Admin Access</p>
          </div>
        </div>

        <div className="card p-6">
          <h1 className="font-semibold text-cream-100 mb-1">Sign in</h1>
          <p className="text-sm text-cream-500/60 mb-6">Access the admin dashboard</p>

          {error && (
            <div className="mb-4 px-3 py-2.5 rounded-xl bg-red-900/20 border border-red-800/30 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
                className="input-base"
                placeholder="admin@latech.edu"
              />
            </div>

            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="input-base pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cream-500/50 hover:text-cream-300 transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? (
                'Signing in…'
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign in
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-cream-500/40 mt-4">
          For access, contact your system administrator
        </p>
      </motion.div>
    </div>
  )
}
