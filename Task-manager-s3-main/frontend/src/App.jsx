// App.jsx
import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { TaskProvider } from './context/TaskContext'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import FilterBar from './components/FilterBar'
import TaskList from './components/TaskList'
import TaskForm from './components/TaskForm'
import ChartsPanel from './components/ChartsPanel'
import AlertBanner from './components/AlertBanner'
import { BarChart2, ListTodo } from 'lucide-react'

function AppInner() {
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [activeTab, setActiveTab] = useState('tasks') // 'tasks' | 'charts'

  const openNew  = () => { setEditingTask(null); setFormOpen(true) }
  const openEdit = (task) => { setEditingTask(task); setFormOpen(true) }
  const closeForm = () => { setFormOpen(false); setEditingTask(null) }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-5">
        {/* Alert banner */}
        <AlertBanner />

        {/* Stats row */}
        <StatsBar />

        {/* Tab switcher */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-0">
          {[
            { id: 'tasks',  label: 'Tasks',  Icon: ListTodo },
            { id: 'charts', label: 'Charts', Icon: BarChart2 },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
                activeTab === id
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'tasks' ? (
          <div className="space-y-4">
            <FilterBar onNewTask={openNew} />
            <TaskList onEdit={openEdit} />
          </div>
        ) : (
          <ChartsPanel />
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-slate-400 border-t border-slate-100 dark:border-slate-800">
        TaskFlow · Student Task Manager · Powered by AWS S3
      </footer>

      {/* Modal */}
      {formOpen && (
        <TaskForm task={editingTask} onClose={closeForm} />
      )}

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--toast-bg, #fff)',
            color: '#0f172a',
            borderRadius: 12,
            boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
            fontSize: 14,
          }
        }}
      />
    </div>
  )
}

export default function App() {
  return (
    <TaskProvider>
      <AppInner />
    </TaskProvider>
  )
}
