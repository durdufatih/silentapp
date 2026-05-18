'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { IdeaCard, Room, Participant } from '@/lib/types'
import { formatDistanceToNow, format } from 'date-fns'
import CardModal from './CardModal'
import AddCardForm from './AddCardForm'
import FinalDecisionModal from './FinalDecisionModal'
import ShareModal from './ShareModal'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type Props = {
  initialRoom: Room
  initialCards: IdeaCard[]
  initialParticipants: Participant[]
  participantId: string
}

export default function RoomBoard({
  initialRoom,
  initialCards,
  initialParticipants,
  participantId,
}: Props) {
  const [room, setRoom] = useState(initialRoom)
  const [cards, setCards] = useState(initialCards)
  const [participants, setParticipants] = useState(initialParticipants)
  const [selectedCard, setSelectedCard] = useState<IdeaCard | null>(null)
  const [showDecisionModal, setShowDecisionModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({})

  const isCreator = room.creator_participant_id === participantId

  // Fetch cards with participant info
  const fetchCards = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('idea_cards')
      .select('*, participant:room_participants(id, nickname)')
      .eq('room_id', room.id)
      .order('created_at', { ascending: true })
    if (data) setCards(data as IdeaCard[])
  }, [room.id])

  // Fetch comment counts
  const fetchCommentCounts = useCallback(async () => {
    if (cards.length === 0) return
    const supabase = createClient()
    const { data } = await supabase
      .from('card_comments')
      .select('card_id')
      .in('card_id', cards.map(c => c.id))

    if (data) {
      const counts: Record<string, number> = {}
      data.forEach(row => {
        counts[row.card_id] = (counts[row.card_id] || 0) + 1
      })
      setCommentCounts(counts)
    }
  }, [cards])

  useEffect(() => {
    fetchCommentCounts()
  }, [fetchCommentCounts])

  // Realtime subscriptions
  useEffect(() => {
    const supabase = createClient()

    const cardsSub = supabase
      .channel(`room-cards-${room.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'idea_cards', filter: `room_id=eq.${room.id}` },
        () => fetchCards()
      )
      .subscribe()

    const roomSub = supabase
      .channel(`room-meta-${room.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` },
        payload => setRoom(r => ({ ...r, ...payload.new }))
      )
      .subscribe()

    const commentsSub = supabase
      .channel(`room-comments-${room.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'card_comments' },
        payload => {
          setCommentCounts(prev => ({
            ...prev,
            [payload.new.card_id]: (prev[payload.new.card_id] || 0) + 1,
          }))
        }
      )
      .subscribe()

    const participantsSub = supabase
      .channel(`room-participants-${room.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` },
        payload => setParticipants(prev => [...prev, payload.new as Participant])
      )
      .subscribe()

    return () => {
      cardsSub.unsubscribe()
      roomSub.unsubscribe()
      commentsSub.unsubscribe()
      participantsSub.unsubscribe()
    }
  }, [room.id, fetchCards])

  const deadlinePassed = room.deadline && new Date(room.deadline) < new Date()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Final Decision Banner */}
      {room.final_decision && (
        <div className="bg-emerald-900/30 border-b border-emerald-700/50 px-4 py-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-start gap-3">
              <span className="text-emerald-400 text-lg shrink-0">✓</span>
              <div>
                <p className="text-emerald-300 font-semibold text-sm uppercase tracking-wider mb-1">Final Decision</p>
                <p className="text-emerald-100 leading-relaxed">{room.final_decision}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {room.is_archived && (
                <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 text-xs font-medium">Archived</span>
              )}
              {room.deadline && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${deadlinePassed ? 'bg-red-900/40 text-red-400' : 'bg-slate-700/60 text-slate-400'}`}>
                  {deadlinePassed ? 'Deadline passed' : `Due ${format(new Date(room.deadline), 'MMM d, h:mm a')}`}
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-100 leading-snug">{room.topic}</h1>
            {room.description && (
              <div className="text-sm text-slate-400 mt-1 markdown-content line-clamp-2">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{room.description}</ReactMarkdown>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {participants.length} {participants.length === 1 ? 'person' : 'people'}
            </div>

            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-slate-100 text-sm font-medium transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share
            </button>

            {isCreator && !room.is_archived && (
              <button
                onClick={() => setShowDecisionModal(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-700/70 hover:bg-emerald-600 text-emerald-100 text-sm font-medium transition-colors"
              >
                <span>✓</span>
                <span className="hidden sm:inline">Decide</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {/* Cards count */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-500">
            {cards.length} {cards.length === 1 ? 'idea' : 'ideas'}
          </p>
          <div className="flex items-center gap-1">
            {participants.slice(0, 6).map(p => (
              <div
                key={p.id}
                title={p.nickname}
                className="w-7 h-7 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300"
              >
                {p.nickname[0]?.toUpperCase()}
              </div>
            ))}
            {participants.length > 6 && (
              <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400">
                +{participants.length - 6}
              </div>
            )}
          </div>
        </div>

        {/* Idea grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {cards.map(card => (
            <button
              key={card.id}
              onClick={() => setSelectedCard(card)}
              className="text-left bg-slate-900/60 border border-slate-700/60 hover:border-indigo-600/50 hover:bg-slate-800/60 rounded-2xl p-5 transition-all group shadow-sm hover:shadow-indigo-900/20 hover:shadow-md"
            >
              <h3 className="font-semibold text-slate-100 leading-snug mb-2 group-hover:text-indigo-300 transition-colors">
                {card.title}
              </h3>
              {card.description && (
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 mb-3">
                  {card.description}
                </p>
              )}
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300">
                    {card.participant?.nickname?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <span className="text-xs text-slate-500">{card.participant?.nickname}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-600">
                  {(commentCounts[card.id] || 0) > 0 && (
                    <span className="flex items-center gap-1 text-slate-500">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      {commentCounts[card.id]}
                    </span>
                  )}
                  <span>{formatDistanceToNow(new Date(card.created_at), { addSuffix: true })}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Add card form */}
        {!room.is_archived && (
          <AddCardForm
            shortId={room.short_id}
            participantId={participantId}
            onAdded={fetchCards}
          />
        )}

        {cards.length === 0 && (
          <div className="text-center py-16 text-slate-600">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-lg font-medium mb-1">No ideas yet</p>
            <p className="text-sm">Be the first to add an idea above!</p>
          </div>
        )}
      </main>

      {/* Modals */}
      {selectedCard && (
        <CardModal
          card={selectedCard}
          participantId={participantId}
          onClose={() => setSelectedCard(null)}
        />
      )}

      {showShareModal && (
        <ShareModal
          topic={room.topic}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showDecisionModal && (
        <FinalDecisionModal
          shortId={room.short_id}
          participantId={participantId}
          onDecision={text => setRoom(r => ({ ...r, final_decision: text, is_archived: true }))}
          onClose={() => setShowDecisionModal(false)}
        />
      )}
    </div>
  )
}
