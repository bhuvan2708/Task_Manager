// context/TaskContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import * as api from '../api/tasks'
import toast from 'react-hot-toast'

const TaskContext = createContext()

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [health, setHealth] = useState(null)
  const [filter, setFilter] = useState({ priority: 'all', status: 'all', search: '' })
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true' ||
      window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  // ─── Dark mode ──────────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  // ─── Load data ──────────────────────────────────────────────────────────────
  const loadTasks = useCallback(async () => {
    const h = await api.checkHealth()
    setHealth(h)
    const { data, source } = await api.fetchTasks()
    setTasks(data)
    if (source === 'local' && h.status !== 'ok') {
      toast('Working offline — changes saved locally', { icon: '💾' })
    }
    setLoading(false)
  }, [])

  const loadStats = useCallback(async () => {
    const s = await api.fetchStats()
    setStats(s)
  }, [])

  useEffect(() => {
    loadTasks()
    loadStats()
  }, [loadTasks, loadStats])

  // ─── CRUD ────────────────────────────────────────────────────────────────────
  const addTask = async (payload) => {
    const task = await api.createTask(payload)
    setTasks(prev => [task, ...prev])
    await loadStats()
    toast.success('Task created!')
    return task
  }

  const editTask = async (id, payload) => {
    const updated = await api.updateTask(id, payload)
    setTasks(prev => prev.map(t => t.id === id ? updated : t))
    await loadStats()
    toast.success('Task updated!')
    return updated
  }

  const toggleTask = async (id) => {
    const updated = await api.toggleTask(id)
    setTasks(prev => prev.map(t => t.id === id ? updated : t))
    await loadStats()
  }

  const removeTask = async (id) => {
    await api.deleteTask(id)
    setTasks(prev => prev.filter(t => t.id !== id))
    await loadStats()
    toast.success('Task deleted')
  }

  // ─── Filtered tasks ─────────────────────────────────────────────────────────
  const filteredTasks = tasks.filter(task => {
    if (filter.priority !== 'all' && task.priority !== filter.priority) return false
    if (filter.status === 'completed' && !task.completed) return false
    if (filter.status === 'pending' && task.completed) return false
    if (filter.status === 'overdue') {
      const today = new Date().toISOString().split('T')[0]
      if (!(!task.completed && task.dueDate && task.dueDate < today)) return false
    }
    if (filter.search && !task.text.toLowerCase().includes(filter.search.toLowerCase()) &&
        !task.description?.toLowerCase().includes(filter.search.toLowerCase())) return false
    return true
  })

  return (
    <TaskContext.Provider value={{
      tasks, filteredTasks, stats, loading, health,
      filter, setFilter,
      darkMode, setDarkMode,
      addTask, editTask, toggleTask, removeTask,
      reload: loadTasks,
    }}>
      {children}
    </TaskContext.Provider>
  )
}

export const useTasks = () => useContext(TaskContext)
