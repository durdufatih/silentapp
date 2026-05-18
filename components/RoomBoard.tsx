'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { IdeaCard, Room, Participant } from '@/lib/types'
import { format } from 'date-fns'
import IdeaCardInline from './IdeaCardInline'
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

export default function RoomBoard({ initialRoom, initialCards, initialParticipants, participantId }: Props) {
  const [room, setRoom] = useState(initialRoom)
  const [cards, setCards] = useState(initialCards)
  const [participants, setParticipants] = useState(initialParticipants)
  const [showDecisionModal, setShowDecisionModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)

  const isCreator = room.creator_participant_id === participantId

  const fetchCards = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('idea_cards')
      .select('*, participant:room_participants(id, nickname)')
      .eq('room_id', room.id)
      .order('created_at', { ascending: true })
    if (data) setCards(data as IdeaCard[])
  }, [room.id])

  // Realtime: new cards + room updates + new participants
  useEffect(() => {
    const supabase = createClient()

    const cardsSub = supabase
      .channel(`room-cards-${room.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'idea_cards', filter: `room_id=eq.${room.id}` },
        () => fetchCards()
      )
      .subscribe()

    const roomSub = supabase
      .channel(`room-meta-${room.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` },
        payload => setRoom(r => ({ ...r, ...payload.new }))
      )
      .subscribe()

    const participantsSub = supabase
      .channel(`room-participants-${room.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` },
        payload => setParticipants(prev => {
          if (prev.some(p => p.id === payload.new.id)) return prev
          return [...prev, payload.new as Participant]
        })
      )
      .subscribe()

    return () => {
      cardsSub.unsubscribe()
      roomSub.unsubscribe()
      participantsSub.unsubscribe()
    }
  }, [room.id, fetchCards])

  const deadlinePassed = room.deadline && new Date(room.deadline) < new Date()

  return (
    <div className="min-h-screen flex flex-col">

      {/* Final Decision Banner */}
      {room.final_decision && (
        <div className="bg-emerald-900/30 border-b border-emerald-700/50 px-4 py-4">
          <div className="max-w-6xl mx-auto flex items-start gap-3">
            <span className="text-emerald-400 text-lg shrink-0">✓</span>
            <div>
              <p className="text-emerald-300 font-semibold text-xs uppercase tracking-wider mb-1">Final Decision</p>
              <p className="text-emerald-100 leading-relaxed">{room.final_decision}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              {room.is_archived && (
                <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 text-xs font-medium">Archived</span>
              )}
              {room.deadline && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${deadlinePassed ? 'bg-red-900/40 text-red-400' : 'bg-slate-700/60 text-slate-400'}`}>
                  {deadlinePassed ? 'Deadline passed' : `Due ${format(new Date(room.deadline), 'MMM d, h:mm a')}`}
                </span>
              )}
            </div>
            <h1 className="text-lg font-bold text-slate-100 leading-snug">{room.topic}</h1>
            {room.description && (
              <div className="text-xs text-slate-500 mt-0.5 markdown-content line-clamp-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{room.description}</ReactMarkdown>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Live participant avatars */}
            <div className="hidden sm:flex items-center gap-1">
              {participants.slice(0, 5).map(p => (
                <div key={p.id} title={p.nickname}
                  className="w-7 h-7 rounded-full bg-indigo-900/60 border-2 border-slate-900 flex items-center justify-center text-xs font-bold text-indigo-300">
                  {p.nickname[0]?.toUpperCase()}
                </div>
              ))}
              {participants.length > 5 && (
                <div className="w-7 h-7 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-xs text-slate-400">
                  +{participants.length - 5}
                </div>
              )}
              <div className="flex items-center gap-1 ml-1 text-xs text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {participants.length}
              </div>
            </div>

            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-slate-100 text-sm font-medium transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share
            </button>

            {isCreator && !room.is_archived && (
              <button
                onClick={() => setShowDecisionModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700/70 hover:bg-emerald-600 text-emerald-100 text-sm font-medium transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="hidden sm:inline">Decide</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">

        {/* Add card */}
        {!room.is_archived && (
          <div className="mb-6">
            <AddCardForm shortId={room.short_id} participantId={participantId} onAdded={fetchCards} />
          </div>
        )}

        {/* Empty state */}
        {cards.length === 0 && (
          <div className="text-center py-20 text-slate-600">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-lg font-medium mb-1">No ideas yet</p>
            <p className="text-sm">Add the first idea above — others will jump in!</p>
          </div>
        )}

        {/* Idea cards grid — each has inline comments */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {cards.map(card => (
            <IdeaCardInline
              key={card.id}
              card={card}
              participantId={participantId}
              participants={participants}
              isArchived={room.is_archived}
            />
          ))}
        </div>
      </main>

      {/* Modals */}
      {showShareModal && (
        <ShareModal topic={room.topic} onClose={() => setShowShareModal(false)} />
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
