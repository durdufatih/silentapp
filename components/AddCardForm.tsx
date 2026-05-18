'use client'

import { useState } from 'react'

type Props = {
  shortId: string
  participantId: string
  onAdded: () => void
}

export default function AddCardForm({ shortId, participantId, onAdded }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)

    try {
      const res = await fetch(`/api/rooms/${shortId}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, participant_id: participantId }),
      })

      if (res.ok) {
        setTitle('')
        setDescription('')
        setOpen(false)
        onAdded()
      }
    } finally {
      setLoading(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl border-2 border-dashed border-slate-700 hover:border-indigo-600 hover:bg-indigo-900/10 text-slate-500 hover:text-indigo-400 transition-all group"
      >
        <span className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center text-xl leading-none group-hover:border-indigo-400 transition-colors">+</span>
        <span className="font-medium">Add new idea</span>
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 space-y-3"
    >
      <input
        type="text"
        required
        autoFocus
        placeholder="Idea title..."
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
      />
      <textarea
        rows={2}
        placeholder="More details... (optional)"
        value={description}
        onChange={e => setDescription(e.target.value)}
        className="w-full px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
      />
      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={() => { setOpen(false); setTitle(''); setDescription('') }}
          className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || !title.trim()}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-medium transition-colors"
        >
          {loading ? 'Adding...' : 'Add idea'}
        </button>
      </div>
    </form>
  )
}
