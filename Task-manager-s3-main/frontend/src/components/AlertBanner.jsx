// components/AlertBanner.jsx
import { Bell, X } from 'lucide-react'
import { useState } from 'react'
import { useTasks } from '../context/TaskContext'
import { isToday, parseISO } from 'date-fns'

export default function AlertBanner() {
  const { tasks } = useTasks()
  const [dismissed, setDismissed] = useState(false)

  const dueTodayTasks = tasks.filter(
    t => !t.completed && t.dueDate && isToday(parseISO(t.dueDate))
  )
  const overdueTasks = tasks.filter(
    t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date(new Date().toDateString())
  )

  if (dismissed || (dueTodayTasks.length === 0 && overdueTasks.length === 0)) return null

  return (
    <div className="rounded-2xl overflow-hidden animate-slide-up">
      {overdueTasks.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 flex items-center gap-3">
          <Bell className="w-4 h-4 text-red-500 flex-shrink-0 animate-bounce" />
          <p className="text-sm text-red-700 dark:text-red-300 flex-1">
            <span className="font-semibold">{overdueTasks.length} overdue task{overdueTasks.length > 1 ? 's' : ''}:</span>{' '}
            {overdueTasks.slice(0, 2).map(t => t.text).join(', ')}
            {overdueTasks.length > 2 ? ` and ${overdueTasks.length - 2} more` : ''}
          </p>
        </div>
      )}
      {dueTodayTasks.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 flex items-center gap-3">
          <Bell className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-300 flex-1">
            <span className="font-semibold">{dueTodayTasks.length} task{dueTodayTasks.length > 1 ? 's' : ''} due today:</span>{' '}
            {dueTodayTasks.slice(0, 2).map(t => t.text).join(', ')}
            {dueTodayTasks.length > 2 ? ` and ${dueTodayTasks.length - 2} more` : ''}
          </p>
          <button onClick={() => setDismissed(true)} className="text-amber-400 hover:text-amber-600 flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
