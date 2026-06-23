import { useState, useEffect, useCallback } from 'react'
import { supabase, type Note } from './lib/supabase'
import NoteList from './components/NoteList'
import NoteEditor from './components/NoteEditor'

export default function App() {
  const [notes, setNotes] = useState<Note[]>([])
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchNotes = useCallback(async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('updated_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setNotes(data ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  const handleCreate = async (title: string, content: string) => {
    const { data, error } = await supabase
      .from('notes')
      .insert({ title, content })
      .select()
      .single()

    if (error) {
      setError(error.message)
      return
    }
    setNotes(prev => [data, ...prev])
    setSelectedNote(data)
    setIsCreating(false)
  }

  const handleUpdate = async (id: string, title: string, content: string) => {
    const { data, error } = await supabase
      .from('notes')
      .update({ title, content, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      setError(error.message)
      return
    }
    setNotes(prev => prev.map(n => (n.id === id ? data : n)).sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    ))
    setSelectedNote(data)
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (error) {
      setError(error.message)
      return
    }
    setNotes(prev => prev.filter(n => n.id !== id))
    if (selectedNote?.id === id) setSelectedNote(null)
  }

  const handleNewNote = () => {
    setSelectedNote(null)
    setIsCreating(true)
  }

  const handleSelectNote = (note: Note) => {
    setIsCreating(false)
    setSelectedNote(note)
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-800">Notes</h1>
          <button
            onClick={handleNewNote}
            className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-colors text-xl leading-none"
            title="New note"
          >
            +
          </button>
        </div>
        {loading ? (
          <div className="p-4 text-slate-400 text-sm">Loading...</div>
        ) : (
          <NoteList
            notes={notes}
            selectedId={selectedNote?.id ?? null}
            onSelect={handleSelectNote}
          />
        )}
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        {error && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-2 text-red-700 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {isCreating ? (
          <NoteEditor
            key="new"
            note={null}
            onSave={handleCreate}
            onCancel={() => setIsCreating(false)}
          />
        ) : selectedNote ? (
          <NoteEditor
            key={selectedNote.id}
            note={selectedNote}
            onSave={(title, content) => handleUpdate(selectedNote.id, title, content)}
            onDelete={() => handleDelete(selectedNote.id)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
            <svg className="w-12 h-12 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">Select a note or create a new one</p>
            <button
              onClick={handleNewNote}
              className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
            >
              New Note
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
