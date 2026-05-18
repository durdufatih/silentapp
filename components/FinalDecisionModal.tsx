'use client'

import { useState } from 'react'

type Props = {
  shortId: string
  participantId: string
  onDecision: (decision: string) => void
  onClose: () => void
}

export default function FinalDecisionModal({ shortId, participantId, onDecision, onClose }: Props) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch(`/api/rooms/${shortId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ final_decision: text, participant_id: participantId }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      onDecision(text)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed')
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl p-6">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Mark Final Decision</h2>
            <p className="text-sm text-slate-500 mt-1">This will pin the decision and archive the room.</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            required
            autoFocus
            rows={4}
            placeholder="Summarize the final agreement or decision reached..."
            value={text}
            onChange={e => setText(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
          />

          {error && (
            <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/50 rounded-lg px-4 py-2">{error}</p>
          )}

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-slate-400 hover:text-slate-200 transition">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !text.trim()}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-semibold transition-colors"
            >
              {loading ? 'Saving...' : 'Mark as Decided ✓'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
