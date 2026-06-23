import type { Note } from '../lib/supabase'

type Props = {
  notes: Note[]
  selectedId: string | null
  onSelect: (note: Note) => void
}

function formatDate(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / 86400000)

  if (days === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (days === 1) return 'Yesterday'
  if (days < 7) return d.toLocaleDateString([], { weekday: 'short' })
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export default function NoteList({ notes, selectedId, onSelect }: Props) {
  if (notes.length === 0) {
    return (
      <div className="p-4 text-slate-400 text-sm text-center mt-8">
        No notes yet. Create your first one!
      </div>
    )
  }

  return (
    <ul className="flex-1 overflow-y-auto">
      {notes.map(note => (
        <li key={note.id}>
          <button
            onClick={() => onSelect(note)}
            className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors ${
              selectedId === note.id ? 'bg-indigo-50 border-l-2 border-l-indigo-500' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className={`text-sm font-medium truncate ${selectedId === note.id ? 'text-indigo-700' : 'text-slate-800'}`}>
                {note.title || 'Untitled'}
              </span>
              <span className="text-xs text-slate-400 shrink-0">{formatDate(note.updated_at)}</span>
            </div>
            <p className="text-xs text-slate-400 truncate">{note.content || 'No content'}</p>
          </button>
        </li>
      ))}
    </ul>
  )
}
