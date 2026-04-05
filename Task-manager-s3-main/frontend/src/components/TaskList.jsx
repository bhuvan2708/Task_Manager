// components/TaskList.jsx
import { useTasks } from '../context/TaskContext'
import TaskCard from './TaskCard'
import { ListTodo } from 'lucide-react'

export default function TaskList({ onEdit }) {
  const { filteredTasks, loading, filter } = useTasks()

  if (loading) return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="card p-4 animate-pulse">
          <div className="flex gap-3">
            <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 mt-0.5" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-lg w-3/4" />
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-lg w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  if (filteredTasks.length === 0) return (
    <div className="card p-12 text-center animate-fade-in">
      <ListTodo className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
      <p className="text-slate-500 dark:text-slate-400 font-medium">
        {filter.search || filter.priority !== 'all' || filter.status !== 'all'
          ? 'No tasks match your filters'
          : 'No tasks yet — create your first one!'}
      </p>
    </div>
  )

  return (
    <div className="space-y-3">
      {filteredTasks.map(task => (
        <TaskCard key={task.id} task={task} onEdit={onEdit} />
      ))}
    </div>
  )
}
