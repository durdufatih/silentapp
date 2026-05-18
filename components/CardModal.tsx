'use client'

import { useState, useEffect, useRef } from 'react'
import { IdeaCard, CardComment } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'

type Props = {
  card: IdeaCard
  participantId: string
  onClose: () => void
}

export default function CardModal({ card, participantId, onClose }: Props) {
  const [comments, setComments] = useState<CardComment[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/cards/${card.id}/comments`)
      .then(r => r.json())
      .then(d => { setComments(d.comments || []); setFetching(false) })
  }, [card.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)

    try {
      const res = await fetch(`/api/cards/${card.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, participant_id: participantId }),
      })
      const data = await res.json()
      if (res.ok) {
        setComments(prev => [...prev, data.comment])
        setContent('')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-700/60 flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-slate-100 leading-snug">{card.title}</h2>
            <p className="text-xs text-slate-500 mt-1">
              by <span className="text-slate-400">{card.participant?.nickname}</span>
              {' · '}{formatDistanceToNow(new Date(card.created_at), { addSuffix: true })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-300 transition-colors shrink-0"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Card description */}
        {card.description && (
          <div className="px-5 py-4 border-b border-slate-700/40">
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{card.description}</p>
          </div>
        )}

        {/* Comments */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 min-h-0">
          {fetching ? (
            <p className="text-slate-500 text-sm text-center py-4">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">No comments yet. Be the first!</p>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
                  {comment.participant?.nickname?.[0]?.toUpperCase() ?? '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium text-slate-300">{comment.participant?.nickname}</span>
                    <span className="text-xs text-slate-600">
                      {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mt-0.5 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Comment input */}
        <form onSubmit={handleComment} className="p-4 border-t border-slate-700/60">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add a reply..."
              value={content}
              onChange={e => setContent(e.target.value)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            <button
              type="submit"
              disabled={loading || !content.trim()}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
