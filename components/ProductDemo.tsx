'use client'

import { useState, useEffect } from 'react'

const DEMO_CARDS = [
  { id: 1, author: 'Sarah K.', avatar: 'S', title: 'Use async standup bots', desc: 'Replace daily standups with a Slack bot that collects updates automatically.', comments: 3, delay: 0 },
  { id: 2, author: 'Marcus T.', avatar: 'M', title: 'Weekly written summaries', desc: 'Every Friday, everyone writes a short "what I did / blockers / next week" doc.', comments: 1, delay: 1200 },
  { id: 3, author: 'Priya N.', avatar: 'P', title: 'Loom video updates', desc: 'Short 2-min Loom recordings instead of meetings — replayable and async.', comments: 5, delay: 2400 },
]

const DEMO_PARTICIPANTS = ['Sarah K.', 'Marcus T.', 'Priya N.', 'You']

export default function ProductDemo() {
  const [visibleCards, setVisibleCards] = useState<number[]>([])
  const [activeCard, setActiveCard] = useState<number | null>(null)
  const [typingComment, setTypingComment] = useState('')
  const [comments, setComments] = useState<string[]>([
    'Love this idea! We tried it for a month and productivity doubled.',
    'Works great for distributed teams.',
  ])
  const [phase, setPhase] = useState<'cards' | 'open' | 'comment' | 'done'>('cards')

  const FULL_COMMENT = 'This is exactly what we need. +1 from me!'

  useEffect(() => {
    // Phase 1: cards appear one by one
    DEMO_CARDS.forEach((card) => {
      setTimeout(() => {
        setVisibleCards(prev => [...prev, card.id])
      }, 600 + card.delay)
    })

    // Phase 2: open a card
    setTimeout(() => {
      setActiveCard(1)
      setPhase('open')
    }, 4200)

    // Phase 3: type a comment
    setTimeout(() => {
      setPhase('comment')
    }, 5000)

    // Phase 4: done, loop
    setTimeout(() => {
      setComments(prev => [...prev, FULL_COMMENT])
      setTypingComment('')
      setPhase('done')
    }, 8500)

    // Reset loop
    setTimeout(() => {
      setVisibleCards([])
      setActiveCard(null)
      setComments(['Love this idea! We tried it for a month and productivity doubled.', 'Works great for distributed teams.'])
      setTypingComment('')
      setPhase('cards')
    }, 11000)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Typing animation
  useEffect(() => {
    if (phase !== 'comment') return
    let i = 0
    const interval = setInterval(() => {
      if (i <= FULL_COMMENT.length) {
        setTypingComment(FULL_COMMENT.slice(0, i))
        i++
      } else {
        clearInterval(interval)
      }
    }, 55)
    return () => clearInterval(interval)
  }, [phase])

  // Loop by remounting — use key trick via parent
  useEffect(() => {
    if (phase !== 'done') return
    // already scheduled reset above
  }, [phase])

  return (
    <div className="relative w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-slate-700/60 bg-slate-950 shadow-2xl shadow-black/40">
      {/* Browser chrome */}
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <div className="flex-1 mx-4">
          <div className="bg-slate-800 rounded-md px-3 py-1 text-xs text-slate-500 font-mono">
            syncmeets.app/room/xK9mP2qR
          </div>
        </div>
      </div>

      {/* App header */}
      <div className="border-b border-slate-800 bg-slate-900/60 px-5 py-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-700/60 text-slate-400">Due Dec 15, 3:00 PM</span>
          </div>
          <h3 className="text-sm font-bold text-slate-100">How should we replace our daily standups?</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {DEMO_PARTICIPANTS.map((p, i) => (
              <div
                key={p}
                title={p}
                style={{ zIndex: DEMO_PARTICIPANTS.length - i }}
                className="w-6 h-6 rounded-full border-2 border-slate-950 bg-indigo-900/80 flex items-center justify-center text-xs font-bold text-indigo-300"
              >
                {p[0]}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            4 live
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="p-5 min-h-[280px]">
        <div className="grid grid-cols-3 gap-3">
          {DEMO_CARDS.map(card => (
            <div
              key={card.id}
              onClick={() => setActiveCard(card.id)}
              className={`rounded-xl border p-4 cursor-pointer transition-all duration-500 ${
                visibleCards.includes(card.id)
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4'
              } ${
                activeCard === card.id
                  ? 'border-indigo-500/60 bg-slate-800/80'
                  : 'border-slate-700/60 bg-slate-900/60 hover:border-indigo-600/40'
              }`}
            >
              <p className="text-xs font-semibold text-slate-200 leading-snug mb-1">{card.title}</p>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{card.desc}</p>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300">
                    {card.avatar}
                  </div>
                  <span className="text-xs text-slate-600">{card.author.split(' ')[0]}</span>
                </div>
                <span className="text-xs text-slate-600 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  {card.comments}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comment drawer — slides up when card is open */}
      <div
        className={`border-t border-slate-800 bg-slate-900/80 transition-all duration-500 overflow-hidden ${
          activeCard ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-5 pt-4 pb-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-300">
              {DEMO_CARDS[0].title}
            </p>
            <button
              onClick={() => setActiveCard(null)}
              className="text-slate-600 hover:text-slate-400 text-xs"
            >
              ✕ close
            </button>
          </div>
          <div className="space-y-2 mb-3 max-h-28 overflow-y-auto">
            {[...comments, ...(phase === 'comment' || phase === 'done' ? [] : [])].map((c, i) => (
              <div key={i} className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
                  {['S', 'M', 'Y'][i % 3]}
                </div>
                <p className="text-xs text-slate-400">{c}</p>
              </div>
            ))}
            {phase === 'comment' && typingComment && (
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-900/60 border border-emerald-800/50 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
                  Y
                </div>
                <p className="text-xs text-slate-300">
                  {typingComment}
                  <span className="inline-block w-0.5 h-3 bg-indigo-400 ml-0.5 animate-pulse align-middle" />
                </p>
              </div>
            )}
            {phase === 'done' && (
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-900/60 border border-emerald-800/50 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
                  Y
                </div>
                <p className="text-xs text-slate-300">{FULL_COMMENT}</p>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <div className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-600">
              Add a reply...
            </div>
            <button className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium">Send</button>
          </div>
        </div>
      </div>
    </div>
  )
}
