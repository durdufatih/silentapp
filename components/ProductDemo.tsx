'use client'

import { useEffect, useRef, useState } from 'react'

// ---------- timeline (ms) ----------
const T = {
  card1:    600,
  card2:    1600,
  card3:    2600,
  click:    3600,
  drawer:   4100,
  type:     4800,
  send:     8200,
  pause:    9400,
  reset:   10200,
  loop:    10800,
}

const CARDS = [
  { id: 1, avatar: 'S', author: 'Sarah', title: 'Use async standup bots', desc: 'Replace daily standups with a Slack bot that collects updates automatically.', comments: 3 },
  { id: 2, avatar: 'M', author: 'Marcus', title: 'Weekly written summaries', desc: 'Every Friday, everyone writes a short "what I did / blockers / next week" doc.', comments: 1 },
  { id: 3, avatar: 'P', author: 'Priya', title: 'Short Loom video updates', desc: '2-min Loom recordings instead of meetings — replayable and async.', comments: 5 },
]

const TYPED_COMMENT = 'This is exactly what we need. +1 from me!'

const EXISTING_COMMENTS = [
  { avatar: 'M', name: 'Marcus', text: 'Love this idea! Tried it for a month — productivity doubled.' },
  { avatar: 'P', name: 'Priya',  text: 'Works great for distributed teams.' },
]

// ---------- component ----------
export default function ProductDemo() {
  const [tick, setTick] = useState(0)          // increments → restarts animation
  return <DemoInner key={tick} onRestart={() => setTick(t => t + 1)} />
}

function DemoInner({ onRestart }: { onRestart: () => void }) {
  const [visibleCards, setVisibleCards] = useState<number[]>([])
  const [activeCard, setActiveCard] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [fading, setFading] = useState(false)

  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const ids: ReturnType<typeof setTimeout>[] = []

    const at = (ms: number, fn: () => void) => { ids.push(setTimeout(fn, ms)) }

    at(T.card1,  () => setVisibleCards([1]))
    at(T.card2,  () => setVisibleCards([1, 2]))
    at(T.card3,  () => setVisibleCards([1, 2, 3]))
    at(T.click,  () => setActiveCard(true))
    at(T.drawer, () => setDrawerOpen(true))

    // typing
    at(T.type, () => {
      let i = 0
      typingRef.current = setInterval(() => {
        i++
        setTyped(TYPED_COMMENT.slice(0, i))
        if (i >= TYPED_COMMENT.length) clearInterval(typingRef.current!)
      }, 55)
    })

    at(T.send,  () => { clearInterval(typingRef.current!); setSubmitted(true) })
    at(T.pause, () => setFading(true))
    at(T.reset, () => onRestart())

    return () => {
      ids.forEach(clearTimeout)
      if (typingRef.current) clearInterval(typingRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`transition-opacity duration-700 ${fading ? 'opacity-0' : 'opacity-100'}`}>
      {/* Browser chrome */}
      <div className="rounded-2xl overflow-hidden border border-slate-700/60 bg-slate-950 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-900 border-b border-slate-800">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
          <div className="flex-1 mx-3">
            <div className="bg-slate-800 rounded-md px-3 py-1 text-xs text-slate-500 font-mono truncate">
              syncmeets.app/room/xK9mP2
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            4 live
          </div>
        </div>

        {/* Room header */}
        <div className="px-5 py-3 border-b border-slate-800 flex items-start justify-between gap-3 bg-slate-900/50">
          <div>
            <span className="text-xs text-slate-600 block mb-0.5">Due Dec 15, 3:00 PM</span>
            <h3 className="text-sm font-bold text-slate-100 leading-snug">How should we replace our daily standups?</h3>
          </div>
          <div className="flex -space-x-1.5 shrink-0">
            {['S','M','P','Y'].map((l, i) => (
              <div key={l} style={{ zIndex: 4 - i }} className="w-6 h-6 rounded-full border-2 border-slate-950 bg-indigo-900/80 flex items-center justify-center text-xs font-bold text-indigo-300">{l}</div>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="p-5 bg-slate-950">
          <div className="grid grid-cols-3 gap-3 mb-0">
            {CARDS.map(card => (
              <div
                key={card.id}
                className={`rounded-xl border p-4 transition-all duration-500 ${
                  visibleCards.includes(card.id) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                } ${
                  activeCard && card.id === 1
                    ? 'border-indigo-500/70 bg-slate-800/80 shadow-lg shadow-indigo-900/20'
                    : 'border-slate-800 bg-slate-900/60'
                }`}
              >
                <p className={`text-xs font-semibold leading-snug mb-1.5 transition-colors ${activeCard && card.id === 1 ? 'text-indigo-300' : 'text-slate-200'}`}>
                  {card.title}
                </p>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-3">{card.desc}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300">{card.avatar}</div>
                    <span className="text-xs text-slate-600">{card.author}</span>
                  </div>
                  <span className="text-xs text-slate-700 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    {card.comments}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Comment drawer */}
          <div className={`overflow-hidden transition-all duration-500 ${drawerOpen ? 'max-h-64 mt-4 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="rounded-xl border border-indigo-500/30 bg-slate-900 p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-indigo-300 truncate">Use async standup bots</p>
                <span className="text-xs text-slate-700">✕</span>
              </div>

              {/* Existing comments */}
              <div className="space-y-2.5 mb-3">
                {EXISTING_COMMENTS.map(c => (
                  <div key={c.name} className="flex gap-2">
                    <div className="w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-800/50 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">{c.avatar}</div>
                    <div>
                      <span className="text-xs font-medium text-slate-400 mr-1.5">{c.name}</span>
                      <span className="text-xs text-slate-500">{c.text}</span>
                    </div>
                  </div>
                ))}

                {/* Typing / submitted comment */}
                {(typed || submitted) && (
                  <div className="flex gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-900/60 border border-emerald-800/50 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">Y</div>
                    <div>
                      <span className="text-xs font-medium text-slate-300 mr-1.5">You</span>
                      <span className="text-xs text-slate-400">
                        {submitted ? TYPED_COMMENT : typed}
                        {!submitted && <span className="inline-block w-0.5 h-3 bg-indigo-400 ml-0.5 animate-pulse align-middle" />}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-2 items-center">
                <div className={`flex-1 px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                  submitted
                    ? 'bg-slate-800 border-slate-700 text-slate-600'
                    : typed
                    ? 'bg-slate-800 border-indigo-500/40 text-slate-300'
                    : 'bg-slate-800 border-slate-700 text-slate-600'
                }`}>
                  {submitted ? 'Add a reply...' : typed || 'Add a reply...'}
                  {!submitted && typed && <span className="inline-block w-0.5 h-3 bg-indigo-400 ml-0.5 animate-pulse align-middle" />}
                </div>
                <button className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${submitted ? 'bg-emerald-600 text-white scale-95' : 'bg-indigo-600 text-white'}`}>
                  {submitted ? '✓' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
