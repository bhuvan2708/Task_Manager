// api/tasks.js — Centralized API calls with localStorage fallback
import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || '/api'

// ─── Axios instance ────────────────────────────────────────────────────────────
const api = axios.create({ baseURL: BASE, timeout: 15000 })

// ─── localStorage fallback (used when backend is not reachable) ────────────────
const LOCAL_KEY = 'taskflow_tasks'

function getLocalTasks() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]') }
  catch { return [] }
}
function saveLocalTasks(tasks) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(tasks))
}

// ─── Health check ──────────────────────────────────────────────────────────────
export async function checkHealth() {
  try {
    const { data } = await api.get('/health')
    return data
  } catch {
    return { status: 'offline', s3Configured: false }
  }
}

// ─── Tasks ────────────────────────────────────────────────────────────────────
export async function fetchTasks() {
  try {
    const { data } = await api.get('/tasks')
    saveLocalTasks(data) // keep local cache fresh
    return { data, source: 's3' }
  } catch {
    return { data: getLocalTasks(), source: 'local' }
  }
}

export async function createTask(payload) {
  try {
    const { data } = await api.post('/tasks', payload)
    const tasks = getLocalTasks()
    tasks.push(data)
    saveLocalTasks(tasks)
    return data
  } catch {
    // offline fallback
    const task = {
      ...payload,
      id: crypto.randomUUID(),
      completed: false,
      attachments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const tasks = getLocalTasks()
    tasks.push(task)
    saveLocalTasks(tasks)
    return task
  }
}

export async function updateTask(id, payload) {
  try {
    const { data } = await api.put(`/tasks/${id}`, payload)
    const tasks = getLocalTasks().map(t => t.id === id ? data : t)
    saveLocalTasks(tasks)
    return data
  } catch {
    const tasks = getLocalTasks().map(t =>
      t.id === id ? { ...t, ...payload, updatedAt: new Date().toISOString() } : t
    )
    saveLocalTasks(tasks)
    return tasks.find(t => t.id === id)
  }
}

export async function toggleTask(id) {
  try {
    const { data } = await api.patch(`/tasks/${id}/toggle`)
    const tasks = getLocalTasks().map(t => t.id === id ? data : t)
    saveLocalTasks(tasks)
    return data
  } catch {
    const tasks = getLocalTasks().map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    )
    saveLocalTasks(tasks)
    return tasks.find(t => t.id === id)
  }
}

export async function deleteTask(id) {
  try {
    await api.delete(`/tasks/${id}`)
  } catch {}
  const tasks = getLocalTasks().filter(t => t.id !== id)
  saveLocalTasks(tasks)
}

export async function fetchStats() {
  try {
    const { data } = await api.get('/stats')
    return data
  } catch {
    // compute from local cache
    const tasks = getLocalTasks()
    const today = new Date().toISOString().split('T')[0]
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.completed).length,
      pending: tasks.filter(t => !t.completed).length,
      overdue: tasks.filter(t => !t.completed && t.dueDate && t.dueDate < today).length,
      dueToday: tasks.filter(t => !t.completed && t.dueDate === today).length,
      byPriority: {
        High: tasks.filter(t => t.priority === 'High').length,
        Medium: tasks.filter(t => t.priority === 'Medium').length,
        Low: tasks.filter(t => t.priority === 'Low').length,
      }
    }
  }
}

// ─── Attachments ──────────────────────────────────────────────────────────────
export async function uploadAttachment(taskId, file, onProgress) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post(`/tasks/${taskId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress?.(Math.round((e.loaded * 100) / e.total)),
  })
  return data
}

export async function getAttachmentUrl(taskId, key) {
  const { data } = await api.get(`/tasks/${taskId}/attachments/${encodeURIComponent(key)}`)
  return data.url
}

export async function deleteAttachment(taskId, key) {
  await api.delete(`/tasks/${taskId}/attachments/${encodeURIComponent(key)}`)
}
