'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { IdeaCard, Room, Participant } from '@/lib/types'
import { format, formatDistanceToNow, isToday } from 'date-fns'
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

const AVATAR_COLORS = [
  'bg-indigo-900 border-indigo-700 text-indigo-300',
  'bg-violet-900 border-violet-700 text-violet-300',
  'bg-sky-900 border-sky-700 text-sky-300',
  'bg-emerald-900 border-emerald-700 text-emerald-300',
  'bg-rose-900 border-rose-700 text-rose-300',
  'bg-amber-900 border-amber-700 text-amber-300',
  'bg-teal-900 border-teal-700 text-teal-300',
]

function avatarColor(id: string, participants: Participant[]) {
  const idx = participants.findIndex(p => p.id === id)
  return AVATAR_COLORS[(idx < 0 ? 0 : idx) % AVATAR_COLORS.length]
}

function Avatar({ nickname, color, size = 'md' }: { nickname: string; color: string; size?: 'sm' | 'md' }) {
  const sz = size === 'sm' ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-sm'
  return (
    <div className={`${sz} rounded-full border flex items-center justify-center font-bold shrink-0 ${color}`}>
      {nickname[0]?.toUpperCase()}
    </div>
  )
}

function timestamp(iso: string) {
  const d = new Date(iso)
  return isToday(d) ? format(d, 'HH:mm') : formatDistanceToNow(d, { addSuffix: true })
}

export default function RoomBoard({ initialRoom, initialCards, initialParticipants, participantId }: Props) {
  const [room, setRoom] = useState(initialRoom)
  const [posts, setPosts] = useState(initialCards)
  const [participants, setParticipants] = useState(initialParticipants)
  const [typingUsers, setTypingUsers] = useState<string[]>([])
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [showDecision, setShowDecision] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [showDesc, setShowDesc] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const presenceChannel = useRef<ReturnType<typeof createClient>['channel'] extends (name: string) => infer R ? R : never | null>(null)
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const me = participants.find(p => p.id === participantId)
  const myColor = avatarColor(participantId, participants)
  const isCreator = room.creator_participant_id === participantId
  const deadlinePassed = room.deadline && new Date(room.deadline) < new Date()

  // Scroll to bottom on new posts
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [posts, typingUsers])

  // Realtime: new posts + room updates + participants
  useEffect(() => {
    const supabase = createClient()

    const postsSub = supabase
      .channel(`thread-posts-${room.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'idea_cards', filter: `room_id=eq.${room.id}` },
        payload => {
          const incoming = payload.new as IdeaCard
          setPosts(prev => {
            if (prev.some(p => p.id === incoming.id)) return prev
            // Attach participant info
            const participant = participants.find(p => p.id === incoming.participant_id)
            return [...prev, { ...incoming, participant }]
          })
        }
      )
      .subscribe()

    const roomSub = supabase
      .channel(`thread-room-${room.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` },
        payload => setRoom(r => ({ ...r, ...payload.new }))
      )
      .subscribe()

    const participantsSub = supabase
      .channel(`thread-members-${room.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` },
        payload => setParticipants(prev => {
          if (prev.some(p => p.id === payload.new.id)) return prev
          return [...prev, payload.new as Participant]
        })
      )
      .subscribe()

    return () => {
      postsSub.unsubscribe()
      roomSub.unsubscribe()
      participantsSub.unsubscribe()
    }
  }, [room.id, participants])

  // Presence: typing indicators
  useEffect(() => {
    if (!me) return
    const supabase = createClient()
    const ch = supabase.channel(`presence-${room.id}`, { config: { presence: { key: participantId } } })

    ch.on('presence', { event: 'sync' }, () => {
      const state = ch.presenceState<{ nickname: string; typing: boolean }>()
      const others = Object.entries(state)
        .filter(([key]) => key !== participantId)
        .flatMap(([, arr]) => arr)
        .filter(u => u.typing)
        .map(u => u.nickname)
      setTypingUsers([...new Set(others)])
    })

    ch.subscribe(async status => {
      if (status === 'SUBSCRIBED') {
        await ch.track({ nickname: me.nickname, typing: false })
      }
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    presenceChannel.current = ch as any
    return () => { ch.unsubscribe() }
  }, [room.id, participantId, me])

  const trackTyping = useCallback(async (isTyping: boolean) => {
    if (!presenceChannel.current || !me) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (presenceChannel.current as any).track({ nickname: me.nickname, typing: isTyping })
  }, [me])

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value)
    trackTyping(true)
    if (typingTimer.current) clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => trackTyping(false), 2000)
  }

  const handleSend = async () => {
    const trimmed = content.trim()
    if (!trimmed || sending || room.is_archived) return
    setSending(true)
    setContent('')
    trackTyping(false)

    const res = await fetch(`/api/rooms/${room.short_id}/cards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: trimmed, participant_id: participantId }),
    })

    if (res.ok) {
      const data = await res.json()
      setPosts(prev => {
        if (prev.some(p => p.id === data.card.id)) return prev
        return [...prev, { ...data.card, participant: me }]
      })
    }
    setSending(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">

      {/* ── Header ── */}
      <header className="shrink-0 border-b border-slate-800 bg-slate-900/70 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-1">
                {room.is_archived && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 text-xs">Archived</span>
                )}
                {room.deadline && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${deadlinePassed ? 'bg-red-900/40 text-red-400' : 'bg-slate-800 text-slate-500'}`}>
                    {deadlinePassed ? 'Deadline passed' : `Due ${format(new Date(room.deadline), 'MMM d, HH:mm')}`}
                  </span>
                )}
              </div>

              {/* Topic */}
              <h1 className="font-bold text-slate-100 text-base leading-snug">{room.topic}</h1>

              {/* Description toggle */}
              {room.description && (
                <button onClick={() => setShowDesc(v => !v)} className="text-xs text-indigo-400 hover:text-indigo-300 mt-0.5 transition-colors">
                  {showDesc ? 'Hide details ↑' : 'Show details ↓'}
                </button>
              )}
              {showDesc && room.description && (
                <div className="mt-2 text-sm text-slate-400 leading-relaxed markdown-content border-l-2 border-slate-700 pl-3">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{room.description}</ReactMarkdown>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Participants */}
              <div className="hidden sm:flex -space-x-1.5">
                {participants.slice(0, 4).map((p, i) => (
                  <div key={p.id} title={p.nickname} style={{ zIndex: 4 - i }}
                    className={`w-7 h-7 rounded-full border-2 border-slate-900 flex items-center justify-center text-xs font-bold ${avatarColor(p.id, participants)}`}>
                    {p.nickname[0]?.toUpperCase()}
                  </div>
                ))}
                {participants.length > 4 && (
                  <div className="w-7 h-7 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-xs text-slate-400" style={{ zIndex: 0 }}>
                    +{participants.length - 4}
                  </div>
                )}
              </div>

              <button onClick={() => setShowShare(true)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                title="Share">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </button>

              {isCreator && !room.is_archived && (
                <button onClick={() => setShowDecision(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700/70 hover:bg-emerald-600 text-emerald-100 text-sm font-medium transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="hidden sm:inline">Decide</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Final decision banner */}
        {room.final_decision && (
          <div className="bg-emerald-900/30 border-t border-emerald-800/50 px-4 py-2.5">
            <div className="max-w-3xl mx-auto flex items-start gap-2">
              <span className="text-emerald-400 text-sm shrink-0 mt-0.5">✓</span>
              <div>
                <span className="text-emerald-300 text-xs font-semibold uppercase tracking-wide mr-2">Final Decision</span>
                <span className="text-emerald-100 text-sm">{room.final_decision}</span>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Thread ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-1">

          {posts.length === 0 && (
            <div className="text-center py-20 text-slate-600">
              <p className="text-lg font-medium mb-1">No posts yet</p>
              <p className="text-sm">Be the first to share your thoughts below.</p>
            </div>
          )}

          {posts.map((post, i) => {
            const isMe = post.participant_id === participantId
            const color = avatarColor(post.participant_id, participants)
            const nickname = post.participant?.nickname ?? 'Unknown'
            const prevPost = posts[i - 1]
            const sameAuthor = prevPost?.participant_id === post.participant_id
            const gap = sameAuthor ? 'mt-1' : 'mt-5'

            return (
              <div key={post.id} className={`flex gap-3 group ${gap}`}>
                {/* Avatar — hidden when same author continues */}
                <div className="w-9 shrink-0 flex flex-col items-center">
                  {!sameAuthor ? (
                    <Avatar nickname={nickname} color={color} />
                  ) : (
                    <span className="text-xs text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity w-full text-center pt-1">
                      {format(new Date(post.created_at), 'HH:mm')}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 pb-0.5">
                  {!sameAuthor && (
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className={`text-sm font-semibold ${isMe ? 'text-indigo-300' : 'text-slate-200'}`}>
                        {isMe ? 'You' : nickname}
                      </span>
                      <span className="text-xs text-slate-600">{timestamp(post.created_at)}</span>
                    </div>
                  )}
                  <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {post.title}
                  </p>
                </div>
              </div>
            )
          })}

          {/* Typing indicators */}
          {typingUsers.length > 0 && (
            <div className="flex gap-3 mt-5">
              <div className="w-9 shrink-0" />
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5 items-end h-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-xs text-slate-500">
                  {typingUsers.length === 1
                    ? `${typingUsers[0]} is typing…`
                    : `${typingUsers.slice(0, -1).join(', ')} and ${typingUsers.at(-1)} are typing…`}
                </span>
              </div>
            </div>
          )}

          <div ref={bottomRef} className="h-4" />
        </div>
      </div>

      {/* ── Input ── */}
      {!room.is_archived && (
        <div className="shrink-0 border-t border-slate-800 bg-slate-900/70 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto px-4 py-3 flex gap-3 items-end">
            {me && <Avatar nickname={me.nickname} color={myColor} />}
            <div className="flex-1 relative">
              <textarea
                rows={1}
                placeholder="Share your thoughts… (Ctrl+Enter to send)"
                value={content}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-800 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-600 text-sm resize-none focus:outline-none transition max-h-40 overflow-y-auto"
                style={{ fieldSizing: 'content' } as React.CSSProperties}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={sending || !content.trim()}
              className="mb-0.5 w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors shrink-0"
              title="Send (Ctrl+Enter)"
            >
              {sending
                ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
              }
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showShare && <ShareModal topic={room.topic} onClose={() => setShowShare(false)} />}
      {showDecision && (
        <FinalDecisionModal
          shortId={room.short_id}
          participantId={participantId}
          onDecision={text => setRoom(r => ({ ...r, final_decision: text, is_archived: true }))}
          onClose={() => setShowDecision(false)}
        />
      )}
    </div>
  )
}
