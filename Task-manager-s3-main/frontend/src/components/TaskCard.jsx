// components/TaskCard.jsx
import { useState } from 'react'
import { CheckCircle2, Circle, Pencil, Trash2, Paperclip, ChevronDown, ChevronUp, Tag, Calendar, AlertTriangle } from 'lucide-react'
import { useTasks } from '../context/TaskContext'
import AttachmentPanel from './AttachmentPanel'
import { format, isToday, isPast, parseISO } from 'date-fns'

const PRIORITY_STYLES = {
  High:   { badge: 'priority-high',   bar: 'bg-red-500' },
  Medium: { badge: 'priority-medium', bar: 'bg-amber-500' },
  Low:    { badge: 'priority-low',    bar: 'bg-emerald-500' },
}

export default function TaskCard({ task, onEdit }) {
  const { toggleTask, removeTask, editTask } = useTasks()
  const [expanded, setExpanded] = useState(false)
  const [toggling, setToggling] = useState(false)

  const style = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
  const hasAttachments = task.attachments?.length > 0

  const isOverdue = !task.completed && task.dueDate &&
    isPast(parseISO(task.dueDate)) && !isToday(parseISO(task.dueDate))
  const isDueToday = !task.completed && task.dueDate && isToday(parseISO(task.dueDate))

  const handleToggle = async () => {
    setToggling(true)
    await toggleTask(task.id)
    setToggling(false)
  }

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return
    await removeTask(task.id)
  }

  const handleAttachmentUpdate = async (updatedTask) => {
    await editTask(task.id, { attachments: updatedTask.attachments })
  }

  return (
    <div className={`card overflow-hidden animate-slide-up transition-all duration-200 ${
      task.completed ? 'opacity-60' : ''
    }`}>
      {/* Priority bar */}
      <div className={`h-1 ${style.bar}`} />

      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={handleToggle}
            disabled={toggling}
            className="mt-0.5 flex-shrink-0 text-brand-500 hover:text-brand-600 transition-colors"
          >
            {task.completed
              ? <CheckCircle2 className="w-5 h-5" />
              : <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600" />
            }
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className={`font-semibold text-slate-900 dark:text-white leading-snug ${
                task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''
              }`}>
                {task.text}
              </p>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => onEdit(task)} className="btn-ghost p-1.5 rounded-lg" title="Edit">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={handleDelete} className="btn-ghost p-1.5 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {/* Priority badge */}
              <span className={`badge ${style.badge}`}>{task.priority}</span>

              {/* Due date */}
              {task.dueDate && (
                <span className={`badge ${
                  isOverdue  ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                  isDueToday ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                               'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                }`}>
                  {isOverdue && <AlertTriangle className="w-3 h-3" />}
                  <Calendar className="w-3 h-3" />
                  {isOverdue ? 'Overdue · ' : isDueToday ? 'Due today · ' : ''}
                  {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                </span>
              )}

              {/* Tags */}
              {task.tags?.map(t => (
                <span key={t} className="badge bg-brand-50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-300">
                  <Tag className="w-3 h-3" />{t}
                </span>
              ))}

              {/* Attachment count */}
              {hasAttachments && (
                <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  <Paperclip className="w-3 h-3" />{task.attachments.length}
                </span>
              )}
            </div>

            {/* Description preview */}
            {task.description && !expanded && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">{task.description}</p>
            )}
          </div>
        </div>

        {/* Expand toggle */}
        {(task.description || true) && (
          <button
            onClick={() => setExpanded(e => !e)}
            className="w-full flex items-center justify-center gap-1 mt-3 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            {expanded ? <><ChevronUp className="w-3.5 h-3.5" /> Hide details</> : <><ChevronDown className="w-3.5 h-3.5" /> {task.description ? 'Show details & attachments' : 'Attachments'}</>}
          </button>
        )}
      </div>

      {/* Expanded panel */}
      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-slate-100 dark:border-slate-700 space-y-4 animate-fade-in">
          {task.description && (
            <div className="pt-4">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Description</p>
              <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{task.description}</p>
            </div>
          )}
          <div className="pt-2">
            <AttachmentPanel task={task} onTaskUpdate={handleAttachmentUpdate} />
          </div>
        </div>
      )}
    </div>
  )
}
