'use client'

import { useState, useRef } from 'react'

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
  const titleRef = useRef<HTMLInputElement>(null)

  const handleOpen = () => {
    setOpen(true)
    setTimeout(() => titleRef.current?.focus(), 50)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)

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
    setLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); setTitle(''); setDescription('') }
  }

  if (!open) {
    return (
      <button
        onClick={handleOpen}
        className="w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl border-2 border-dashed border-slate-700 hover:border-indigo-600 hover:bg-indigo-900/10 text-slate-500 hover:text-indigo-400 transition-all group"
      >
        <span className="w-7 h-7 rounded-full border-2 border-current flex items-center justify-center text-lg leading-none font-light">+</span>
        <span className="font-medium text-sm">Add a new idea card</span>
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="bg-slate-800/60 border border-indigo-600/40 rounded-2xl p-4 flex gap-3 items-start">
      <div className="flex-1 space-y-2">
        <input
          ref={titleRef}
          type="text"
          required
          placeholder="Idea title…"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition"
        />
        <textarea
          rows={2}
          placeholder="More details… (optional)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition resize-none"
        />
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        <button
          type="submit"
          disabled={loading || !title.trim()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-medium transition-colors"
        >
          {loading ? '…' : 'Add'}
        </button>
        <button
          type="button"
          onClick={() => { setOpen(false); setTitle(''); setDescription('') }}
          className="px-4 py-2 rounded-xl text-sm text-slate-500 hover:text-slate-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
