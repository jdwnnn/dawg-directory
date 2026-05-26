import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Edit, Trash2, X, Check, AlertTriangle } from 'lucide-react'
import { getAllStaff, deleteStaff, createStaff, updateStaff } from '../../services/staff'
import { getAllDepartments } from '../../services/departments'
import type { Staff } from '../../types'
import { cn, initials } from '../../lib/utils'

export default function AdminStaff() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Staff | null>(null)
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: staff = [], isLoading } = useQuery({ queryKey: ['staff', 'all'], queryFn: getAllStaff })
  const { data: departments = [] } = useQuery({ queryKey: ['departments', 'all'], queryFn: getAllDepartments })

  const deleteMutation = useMutation({
    mutationFn: deleteStaff,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      setDeletingId(null)
    },
  })

  const filtered = staff.filter(s =>
    !search ||
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.title.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = async (data: Partial<Staff>) => {
    if (editing) {
      await updateStaff(editing.id, data)
    } else {
      await createStaff(data)
    }
    queryClient.invalidateQueries({ queryKey: ['staff'] })
    setEditing(null)
    setCreating(false)
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-cream-100">Staff</h1>
          <p className="text-sm text-cream-500/50 mt-0.5">{staff.length} members</p>
        </div>
        <button
          onClick={() => { setCreating(true); setEditing(null) }}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Staff
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream-500/40" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search staff…"
          className="input-base pl-9"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/6">
                {['Name', 'Title', 'Department', 'Status', 'Featured', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-cream-500/50 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-obsidian-700/60 rounded shimmer" />
                        </td>
                      ))}
                    </tr>
                  ))
                : filtered.map(s => (
                    <tr key={s.id} className="hover:bg-white/3 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-xs font-semibold text-cream-200 ring-1 ring-white/8 flex-shrink-0">
                            {initials(s.full_name)}
                          </div>
                          <span className="font-medium text-cream-200">{s.full_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-cream-400/70">{s.title}</td>
                      <td className="px-4 py-3 text-cream-400/70">
                        {departments.find(d => d.id === s.department_id)?.short_name ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-medium border',
                          s.is_active
                            ? 'bg-green-900/30 text-green-400 border-green-800/30'
                            : 'bg-obsidian-600/60 text-cream-500/50 border-white/6'
                        )}>
                          {s.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {s.is_featured && (
                          <Check className="w-4 h-4 text-maroon-400" />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => { setEditing(s); setCreating(false) }}
                            className="p-1.5 rounded-lg hover:bg-white/8 text-cream-500/60 hover:text-cream-200 transition-all"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingId(s.id)}
                            className="p-1.5 rounded-lg hover:bg-red-900/20 text-cream-500/60 hover:text-red-400 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff Form Modal */}
      <AnimatePresence>
        {(editing || creating) && (
          <StaffFormModal
            staff={editing}
            departments={departments}
            onSave={handleSave}
            onClose={() => { setEditing(null); setCreating(false) }}
          />
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
      <AnimatePresence>
        {deletingId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card p-6 max-w-sm w-full"
            >
              <AlertTriangle className="w-8 h-8 text-amber-400 mb-3" />
              <h2 className="font-semibold text-cream-100 mb-1">Delete staff member?</h2>
              <p className="text-sm text-cream-400/60 mb-4">This cannot be undone.</p>
              <div className="flex gap-2">
                <button
                  onClick={() => deleteMutation.mutate(deletingId)}
                  disabled={deleteMutation.isPending}
                  className="btn-primary bg-red-800 hover:bg-red-700 flex-1 justify-center"
                >
                  {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
                </button>
                <button onClick={() => setDeletingId(null)} className="btn-secondary flex-1 justify-center">
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function StaffFormModal({
  staff,
  departments,
  onSave,
  onClose,
}: {
  staff: Staff | null
  departments: import('../../types').Department[]
  onSave: (data: Partial<Staff>) => Promise<void>
  onClose: () => void
}) {
  const [form, setForm] = useState({
    first_name: staff?.first_name ?? '',
    last_name: staff?.last_name ?? '',
    title: staff?.title ?? '',
    department_id: staff?.department_id ?? '',
    email: staff?.email ?? '',
    phone: staff?.phone ?? '',
    office_location: staff?.office_location ?? '',
    office_hours: staff?.office_hours ?? '',
    bio: staff?.bio ?? '',
    is_featured: staff?.is_featured ?? false,
    is_active: staff?.is_active ?? true,
  })
  const [saving, setSaving] = useState(false)

  const set = (key: string, value: unknown) => setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 4 }}
        className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between p-5 border-b border-white/6 sticky top-0 bg-obsidian-800 z-10">
          <h2 className="font-semibold text-cream-100">
            {staff ? 'Edit Staff Member' : 'Add Staff Member'}
          </h2>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">First Name *</label>
              <input value={form.first_name} onChange={e => set('first_name', e.target.value)} required className="input-base" />
            </div>
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Last Name *</label>
              <input value={form.last_name} onChange={e => set('last_name', e.target.value)} required className="input-base" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Title *</label>
            <input value={form.title} onChange={e => set('title', e.target.value)} required className="input-base" placeholder="e.g. Director of Financial Aid" />
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Department *</label>
            <select value={form.department_id} onChange={e => set('department_id', e.target.value)} required className="input-base">
              <option value="">Select department…</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input-base" />
            </div>
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Phone</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input-base" placeholder="(318) 555-0000" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Office Location</label>
            <input value={form.office_location} onChange={e => set('office_location', e.target.value)} className="input-base" placeholder="e.g. Keeny Hall, Room 214" />
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Office Hours</label>
            <input value={form.office_hours} onChange={e => set('office_hours', e.target.value)} className="input-base" placeholder="e.g. Monday–Friday, 8:00 AM – 5:00 PM" />
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Bio</label>
            <textarea
              value={form.bio}
              onChange={e => set('bio', e.target.value)}
              rows={3}
              className="input-base resize-none"
              placeholder="Brief description of responsibilities…"
            />
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={e => set('is_active', e.target.checked)}
                className="w-4 h-4 rounded accent-maroon-600"
              />
              <span className="text-sm text-cream-300">Active</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={e => set('is_featured', e.target.checked)}
                className="w-4 h-4 rounded accent-maroon-600"
              />
              <span className="text-sm text-cream-300">Featured on homepage</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2 border-t border-white/6">
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving…' : staff ? 'Save Changes' : 'Add Staff Member'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}
