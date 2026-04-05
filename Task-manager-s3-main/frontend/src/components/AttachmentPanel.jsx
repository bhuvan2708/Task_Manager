// components/AttachmentPanel.jsx
import { useState, useRef } from 'react'
import { Paperclip, Upload, Trash2, ExternalLink, FileText, Image, File } from 'lucide-react'
import { uploadAttachment, getAttachmentUrl, deleteAttachment } from '../api/tasks'
import toast from 'react-hot-toast'

const FileIcon = ({ mimeType }) => {
  if (mimeType?.startsWith('image/')) return <Image className="w-4 h-4 text-purple-500" />
  if (mimeType?.includes('pdf')) return <FileText className="w-4 h-4 text-red-500" />
  return <File className="w-4 h-4 text-blue-500" />
}

const formatSize = (bytes) => {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function AttachmentPanel({ task, onTaskUpdate }) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()

  const attachments = task.attachments || []

  const handleUpload = async (file) => {
    if (!file) return
    setUploading(true)
    setProgress(0)
    try {
      const att = await uploadAttachment(task.id, file, setProgress)
      const updated = { ...task, attachments: [...attachments, att] }
      onTaskUpdate?.(updated)
      toast.success(`Uploaded ${file.name}`)
    } catch (err) {
      toast.error('Upload failed: ' + (err.response?.data?.error || err.message))
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleUpload(file)
  }

  const openFile = async (att) => {
    try {
      const url = await getAttachmentUrl(task.id, att.key)
      window.open(url, '_blank')
    } catch {
      toast.error('Could not open file')
    }
  }

  const handleDelete = async (att) => {
    if (!confirm(`Delete "${att.name}"?`)) return
    try {
      await deleteAttachment(task.id, att.key)
      const updated = { ...task, attachments: attachments.filter(a => a.key !== att.key) }
      onTaskUpdate?.(updated)
      toast.success('Attachment deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
        <Paperclip className="w-4 h-4" />
        Attachments ({attachments.length})
      </div>

      {/* Drop zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
          dragOver
            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
            : 'border-slate-200 dark:border-slate-600 hover:border-brand-400'
        }`}
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => !uploading && fileRef.current?.click()}
      >
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={e => handleUpload(e.target.files[0])}
        />
        {uploading ? (
          <div className="space-y-2">
            <div className="text-sm text-brand-600">Uploading... {progress}%</div>
            <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-1.5">
              <div
                className="bg-brand-500 h-1.5 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="text-slate-400 text-sm">
            <Upload className="w-5 h-5 mx-auto mb-1" />
            Drop file here or click to upload (max 25 MB)
          </div>
        )}
      </div>

      {/* File list */}
      {attachments.map(att => (
        <div key={att.key} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl group">
          <FileIcon mimeType={att.mimeType} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{att.name}</p>
            <p className="text-xs text-slate-400">{formatSize(att.size)}</p>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => openFile(att)} className="btn-ghost p-1.5 rounded-lg" title="Open">
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => handleDelete(att)} className="btn-ghost p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
