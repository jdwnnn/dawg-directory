import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, X, AlertTriangle, Check } from 'lucide-react'
import { getAllDepartments, deleteDepartment, createDepartment, updateDepartment } from '../../services/departments'
import type { Department } from '../../types'
import { slugify } from '../../lib/utils'
import DepartmentIcon from '../../components/ui/DepartmentIcon'

export default function AdminDepartments() {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<Department | null>(null)
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ['departments', 'all'],
    queryFn: getAllDepartments,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      setDeletingId(null)
    },
  })

  const handleSave = async (data: Partial<Department>) => {
    if (editing) {
      await updateDepartment(editing.id, data)
    } else {
      await createDepartment(data)
    }
    queryClient.invalidateQueries({ queryKey: ['departments'] })
    setEditing(null)
    setCreating(false)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-cream-100">Departments</h1>
          <p className="text-sm text-cream-500/50 mt-0.5">{departments.length} departments</p>
        </div>
        <button onClick={() => { setCreating(true); setEditing(null) }} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Department
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/6">
                {['Department', 'Location', 'Contact', 'Featured', 'Actions'].map(h => (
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
                      {Array.from({ length: 5 }).map((_, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-obsidian-700/60 rounded shimmer" />
                        </td>
                      ))}
                    </tr>
                  ))
                : departments.map(dept => (
                    <tr key={dept.id} className="hover:bg-white/3 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <DepartmentIcon icon={dept.icon} color={dept.color} size="sm" />
                          <div>
                            <p className="font-medium text-cream-200">{dept.name}</p>
                            <p className="text-xs text-cream-500/50">{dept.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-cream-400/70 max-w-xs truncate">{dept.location}</td>
                      <td className="px-4 py-3">
                        <div className="space-y-0.5">
                          {dept.phone && <p className="text-xs text-cream-400/60">{dept.phone}</p>}
                          {dept.email && <p className="text-xs text-cream-400/60">{dept.email}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {dept.is_featured && <Check className="w-4 h-4 text-maroon-400" />}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => { setEditing(dept); setCreating(false) }}
                            className="p-1.5 rounded-lg hover:bg-white/8 text-cream-500/60 hover:text-cream-200 transition-all"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingId(dept.id)}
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

      <AnimatePresence>
        {(editing || creating) && (
          <DepartmentFormModal
            department={editing}
            onSave={handleSave}
            onClose={() => { setEditing(null); setCreating(false) }}
          />
        )}
      </AnimatePresence>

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
              <h2 className="font-semibold text-cream-100 mb-1">Delete department?</h2>
              <p className="text-sm text-cream-400/60 mb-4">
                All associated staff links will be affected. This cannot be undone.
              </p>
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

function DepartmentFormModal({
  department,
  onSave,
  onClose,
}: {
  department: Department | null
  onSave: (data: Partial<Department>) => Promise<void>
  onClose: () => void
}) {
  const [form, setForm] = useState({
    name: department?.name ?? '',
    slug: department?.slug ?? '',
    short_name: department?.short_name ?? '',
    description: department?.description ?? '',
    overview: department?.overview ?? '',
    location: department?.location ?? '',
    phone: department?.phone ?? '',
    email: department?.email ?? '',
    website_url: department?.website_url ?? '',
    color: department?.color ?? '',
    is_featured: department?.is_featured ?? false,
  })
  const [saving, setSaving] = useState(false)

  const set = (key: string, value: unknown) => setForm(f => ({ ...f, [key]: value }))

  const handleNameChange = (name: string) => {
    set('name', name)
    if (!department) set('slug', slugify(name))
  }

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
        exit={{ opacity: 0, scale: 0.97 }}
        className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between p-5 border-b border-white/6 sticky top-0 bg-obsidian-800 z-10">
          <h2 className="font-semibold text-cream-100">
            {department ? 'Edit Department' : 'Add Department'}
          </h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Department Name *</label>
            <input value={form.name} onChange={e => handleNameChange(e.target.value)} required className="input-base" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Slug *</label>
              <input value={form.slug} onChange={e => set('slug', e.target.value)} required className="input-base font-mono text-xs" />
            </div>
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Short Name</label>
              <input value={form.short_name} onChange={e => set('short_name', e.target.value)} className="input-base" placeholder="e.g. Financial Aid" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Description *</label>
            <input value={form.description} onChange={e => set('description', e.target.value)} required className="input-base" />
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Overview</label>
            <textarea value={form.overview} onChange={e => set('overview', e.target.value)} rows={3} className="input-base resize-none" />
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Location *</label>
            <input value={form.location} onChange={e => set('location', e.target.value)} required className="input-base" placeholder="e.g. Keeny Hall, Room 100" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Phone</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input-base" />
            </div>
            <div>
              <label className="block text-xs text-cream-500/60 mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input-base" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Website URL</label>
            <input type="url" value={form.website_url} onChange={e => set('website_url', e.target.value)} className="input-base" />
          </div>

          <div>
            <label className="block text-xs text-cream-500/60 mb-1.5">Accent Color</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.color || '#1A2744'} onChange={e => set('color', e.target.value)} className="w-10 h-10 rounded-lg border border-white/8 cursor-pointer bg-transparent" />
              <input value={form.color} onChange={e => set('color', e.target.value)} className="input-base flex-1 font-mono text-xs" placeholder="#1A2744" />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)} className="w-4 h-4 rounded accent-maroon-600" />
            <span className="text-sm text-cream-300">Featured on homepage</span>
          </label>

          <div className="flex gap-3 pt-2 border-t border-white/6">
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving…' : department ? 'Save Changes' : 'Add Department'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}
