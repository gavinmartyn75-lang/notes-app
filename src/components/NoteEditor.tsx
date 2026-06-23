import { useState, useEffect, useRef } from 'react'
import type { Note } from '../lib/supabase'

type Props = {
  note: Note | null
  onSave: (title: string, content: string) => void
  onDelete?: () => void
  onCancel?: () => void
}

export default function NoteEditor({ note, onSave, onDelete, onCancel }: Props) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isNew = note === null

  useEffect(() => {
    if (isNew) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    setSaved(false)
    saveTimer.current = setTimeout(async () => {
      setSaving(true)
      onSave(title, content)
      setSaving(false)
      setSaved(true)
    }, 800)

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [title, content])

  const handleManualSave = async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    setSaving(true)
    await onSave(title, content)
    setSaving(false)
    setSaved(true)
  }

  const handleDelete = () => {
    if (window.confirm('Delete this note?')) onDelete?.()
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-8 pt-8 pb-4 border-b border-slate-100 flex items-center justify-between gap-4">
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Note title"
          className="flex-1 text-2xl font-semibold text-slate-800 bg-transparent border-none outline-none placeholder:text-slate-300"
        />
        <div className="flex items-center gap-2 shrink-0">
          {saving && <span className="text-xs text-slate-400">Saving...</span>}
          {saved && !saving && <span className="text-xs text-green-500">Saved</span>}
          {isNew && (
            <>
              <button
                onClick={onCancel}
                className="px-3 py-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleManualSave}
                disabled={saving}
                className="px-4 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                Create
              </button>
            </>
          )}
          {!isNew && onDelete && (
            <button
              onClick={handleDelete}
              className="p-1.5 text-slate-300 hover:text-red-500 transition-colors rounded"
              title="Delete note"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Start writing..."
        className="flex-1 px-8 py-6 text-slate-700 bg-transparent border-none outline-none resize-none text-base leading-relaxed placeholder:text-slate-300"
      />
    </div>
  )
}
