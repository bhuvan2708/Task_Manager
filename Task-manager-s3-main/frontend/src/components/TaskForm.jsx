// components/TaskForm.jsx
import { useState, useEffect } from 'react'
import { X, Plus, Tag } from 'lucide-react'
import { useTasks } from '../context/TaskContext'

const PRIORITIES = ['High', 'Medium', 'Low']

export default function TaskForm({ task, onClose }) {
  const { addTask, editTask } = useTasks()
  const editing = !!task

  const [form, setForm] = useState({
    text: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    tags: [],
  })
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (task) setForm({
      text: task.text || '',
      description: task.description || '',
      priority: task.priority || 'Medium',
      dueDate: task.dueDate || '',
      tags: task.tags || [],
    })
  }, [task])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !form.tags.includes(t)) set('tags', [...form.tags, t])
    setTagInput('')
  }
  const removeTag = (t) => set('tags', form.tags.filter(x => x !== t))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.text.trim()) return
    setSaving(true)
    try {
      if (editing) await editTask(task.id, form)
      else await addTask(form)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-lg shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <h2 className="text-lg font-semibold">{editing ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg"><X className="w-4 h-4" /></button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Task name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Task Name *</label>
            <input
              className="input"
              placeholder="What needs to be done?"
              value={form.text}
              onChange={e => set('text', e.target.value)}
              autoFocus
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Add more details..."
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>

          {/* Priority + Due date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={e => set('dueDate', e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tags</label>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                placeholder="Add a tag..."
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
              />
              <button type="button" onClick={addTag} className="btn-ghost px-3">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {form.tags.map(t => (
                  <span key={t} className="badge bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 cursor-pointer" onClick={() => removeTag(t)}>
                    <Tag className="w-3 h-3" />{t} ×
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving || !form.text.trim()} className="btn-primary flex-1">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
