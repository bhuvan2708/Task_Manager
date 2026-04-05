// components/Header.jsx
import { Moon, Sun, RefreshCw, Cloud, CloudOff } from 'lucide-react'
import { useTasks } from '../context/TaskContext'

export default function Header() {
  const { darkMode, setDarkMode, health, reload, loading } = useTasks()
  const online = health?.status === 'ok'
  const s3Ready = health?.s3Configured

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
            ✓
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white leading-none">TaskFlow</h1>
            <p className="text-xs text-slate-400 leading-none mt-0.5">Student Task Manager</p>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* S3 / connection status */}
          <div className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
            s3Ready
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
              : online
              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
          }`}>
            {s3Ready ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
            {s3Ready ? 'S3 Connected' : online ? 'Backend up, S3 not set' : 'Offline (local)'}
          </div>

          {/* Refresh */}
          <button
            onClick={reload}
            className="btn-ghost p-2"
            title="Refresh tasks"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* Dark mode */}
          <button
            onClick={() => setDarkMode(d => !d)}
            className="btn-ghost p-2"
            title="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}
