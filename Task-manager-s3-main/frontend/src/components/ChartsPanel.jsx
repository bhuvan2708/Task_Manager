// components/ChartsPanel.jsx
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'
import { useTasks } from '../context/TaskContext'

const COLORS = {
  completed: '#10b981',
  pending: '#6366f1',
  overdue: '#ef4444',
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#10b981',
}

export default function ChartsPanel() {
  const { stats, darkMode } = useTasks()
  if (!stats) return null

  const statusData = [
    { name: 'Completed', value: stats.completed, color: COLORS.completed },
    { name: 'Pending',   value: stats.pending - stats.overdue, color: COLORS.pending },
    { name: 'Overdue',   value: stats.overdue, color: COLORS.overdue },
  ].filter(d => d.value > 0)

  const priorityData = [
    { name: 'High',   count: stats.byPriority?.High   || 0, fill: COLORS.High },
    { name: 'Medium', count: stats.byPriority?.Medium || 0, fill: COLORS.Medium },
    { name: 'Low',    count: stats.byPriority?.Low    || 0, fill: COLORS.Low },
  ]

  const textColor = darkMode ? '#94a3b8' : '#64748b'
  const gridColor = darkMode ? '#334155' : '#e2e8f0'

  if (stats.total === 0) return (
    <div className="card p-8 text-center text-slate-400">
      <p className="text-4xl mb-2">📊</p>
      <p className="text-sm">Charts will appear once you add tasks</p>
    </div>
  )

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Status Pie */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Task Status</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {statusData.map((entry, i) => (
                <Cell key={i} fill={entry.color} strokeWidth={0} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: darkMode ? '#1e293b' : '#fff',
                border: 'none',
                borderRadius: 12,
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                color: darkMode ? '#f1f5f9' : '#0f172a',
              }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={v => <span style={{ color: textColor, fontSize: 12 }}>{v}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Priority Bar */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Tasks by Priority</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={priorityData} barSize={36}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="name" tick={{ fill: textColor, fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: textColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                background: darkMode ? '#1e293b' : '#fff',
                border: 'none',
                borderRadius: 12,
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                color: darkMode ? '#f1f5f9' : '#0f172a',
              }}
              cursor={{ fill: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }}
            />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {priorityData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
