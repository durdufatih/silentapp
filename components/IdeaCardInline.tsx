'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { IdeaCard, CardComment, Participant } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'

type Props = {
  card: IdeaCard
  participantId: string
  participants: Participant[]
  isArchived: boolean
}

export default function IdeaCardInline({ card, participantId, participants, isArchived }: Props) {
  const [comments, setComments] = useState<CardComment[]>([])
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [fetched, setFetched] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const myParticipant = participants.find(p => p.id === participantId)

  const enrichComment = (raw: CardComment): CardComment => ({
    ...raw,
    participant: participants.find(p => p.id === raw.participant_id),
  })

  // Initial fetch
  useEffect(() => {
    fetch(`/api/cards/${card.id}/comments`)
      .then(r => r.json())
      .then(d => {
        setComments((d.comments || []).map(enrichComment))
        setFetched(true)
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id])

  // Realtime — new comments on this card
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`card-comments-${card.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'card_comments',
        filter: `card_id=eq.${card.id}`,
      }, payload => {
        const incoming = payload.new as CardComment
        setComments(prev => {
          if (prev.some(c => c.id === incoming.id)) return prev
          return [...prev, enrichComment(incoming)]
        })
      })
      .subscribe()

    return () => { channel.unsubscribe() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id, participants])

  // Scroll to newest comment
  useEffect(() => {
    if (fetched) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments, fetched])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed || sending) return
    setSending(true)
    setContent('')

    const res = await fetch(`/api/cards/${card.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: trimmed, participant_id: participantId }),
    })

    if (res.ok) {
      const data = await res.json()
      setComments(prev => {
        if (prev.some(c => c.id === data.comment.id)) return prev
        return [...prev, enrichComment(data.comment)]
      })
    }

    setSending(false)
    inputRef.current?.focus()
  }

  return (
    <div className="flex flex-col bg-slate-900/60 border border-slate-700/60 hover:border-slate-600/80 rounded-2xl overflow-hidden transition-colors">
      {/* Card header */}
      <div className="px-4 pt-4 pb-3">
        <p className="font-semibold text-slate-100 leading-snug mb-1">{card.title}</p>
        {card.description && (
          <p className="text-sm text-slate-400 leading-relaxed mb-2">{card.description}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300">
              {card.participant?.nickname?.[0]?.toUpperCase() ?? '?'}
            </div>
            <span className="text-xs text-slate-500">{card.participant?.nickname}</span>
          </div>
          <span className="text-xs text-slate-700">
            {formatDistanceToNow(new Date(card.created_at), { addSuffix: true })}
          </span>
        </div>
      </div>

      {/* Comments feed */}
      <div className="border-t border-slate-800/80 flex-1 overflow-y-auto max-h-56 px-4 py-3 space-y-3">
        {!fetched ? (
          <div className="flex justify-center py-2">
            <div className="w-4 h-4 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full animate-spin" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-xs text-slate-700 text-center py-3 italic">No reactions yet</p>
        ) : (
          comments.map(comment => (
            <div key={comment.id} className="flex gap-2.5 group">
              <div className="w-6 h-6 rounded-full bg-indigo-900/50 border border-indigo-800/40 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0 mt-0.5">
                {comment.participant?.nickname?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-300">
                    {comment.participant?.nickname ?? 'Unknown'}
                  </span>
                  <span className="text-xs text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed mt-0.5 whitespace-pre-wrap">{comment.content}</p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Inline reply input */}
      {!isArchived && (
        <form
          onSubmit={handleSend}
          className="border-t border-slate-800/80 px-4 py-2.5 flex items-center gap-3 bg-slate-900/30"
        >
          <div className="w-6 h-6 rounded-full bg-indigo-900/50 border border-indigo-800/40 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
            {myParticipant?.nickname?.[0]?.toUpperCase() ?? 'Y'}
          </div>
          <input
            ref={inputRef}
            type="text"
            placeholder="Share your take…"
            value={content}
            onChange={e => setContent(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) handleSend(e) }}
            className="flex-1 bg-transparent text-sm text-slate-300 placeholder-slate-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !content.trim()}
            className="text-indigo-500 hover:text-indigo-300 disabled:text-slate-700 transition-colors shrink-0"
            aria-label="Send"
          >
            {sending ? (
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </form>
      )}
    </div>
  )
}
