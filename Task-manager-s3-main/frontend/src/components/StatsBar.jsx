// components/StatsBar.jsx
import { CheckCircle2, Clock, AlertTriangle, ListTodo, Calendar } from 'lucide-react'
import { useTasks } from '../context/TaskContext'

const Stat = ({ icon: Icon, label, value, color }) => (
  <div className="card p-4 flex items-center gap-3 animate-fade-in">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-2xl font-bold text-slate-900 dark:text-white leading-none">{value ?? '—'}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
    </div>
  </div>
)

export default function StatsBar() {
  const { stats } = useTasks()

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <Stat icon={ListTodo}     label="Total Tasks"  value={stats?.total}    color="bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400" />
      <Stat icon={CheckCircle2} label="Completed"    value={stats?.completed} color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" />
      <Stat icon={Clock}        label="Pending"      value={stats?.pending}   color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
      <Stat icon={Calendar}     label="Due Today"    value={stats?.dueToday}  color="bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" />
      <Stat icon={AlertTriangle} label="Overdue"     value={stats?.overdue}   color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" />
    </div>
  )
}
