// components/FilterBar.jsx
import { Search, SlidersHorizontal } from 'lucide-react'
import { useTasks } from '../context/TaskContext'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'overdue', label: 'Overdue' },
]

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'Any Priority' },
  { value: 'High', label: '🔴 High' },
  { value: 'Medium', label: '🟡 Medium' },
  { value: 'Low', label: '🟢 Low' },
]

export default function FilterBar({ onNewTask }) {
  const { filter, setFilter, filteredTasks } = useTasks()

  const set = (k, v) => setFilter(f => ({ ...f, [k]: v }))

  return (
    <div className="card p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search tasks..."
            value={filter.search}
            onChange={e => set('search', e.target.value)}
          />
        </div>

        {/* Priority filter */}
        <select
          className="input sm:w-44"
          value={filter.priority}
          onChange={e => set('priority', e.target.value)}
        >
          {PRIORITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        {/* New task button */}
        <button onClick={onNewTask} className="btn-primary whitespace-nowrap">
          + New Task
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-fit">
        {STATUS_OPTIONS.map(o => (
          <button
            key={o.value}
            onClick={() => set('status', o.value)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
              filter.status === o.value
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* Result count */}
      <p className="text-xs text-slate-400">
        <SlidersHorizontal className="w-3 h-3 inline mr-1" />
        Showing {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
      </p>
    </div>
  )
}
