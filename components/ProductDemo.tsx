'use client'

import { useEffect, useRef, useState } from 'react'

// ---------- timeline (ms) ----------
const T = {
  post1:   600,
  post2:   1800,
  post3:   3000,
  typing:  4200,
  type:    4800,
  send:    8400,
  pause:   9600,
  reset:  10400,
}

const POSTS = [
  { id: 1, avatar: 'S', name: 'Sarah',  color: 'bg-indigo-900 border-indigo-700 text-indigo-300',  text: 'We should replace daily standups with a Slack bot that auto-collects updates.' },
  { id: 2, avatar: 'M', name: 'Marcus', color: 'bg-violet-900 border-violet-700 text-violet-300',  text: 'Tried it for a month — productivity doubled and no one misses the 9am call.' },
  { id: 3, avatar: 'P', name: 'Priya',  color: 'bg-sky-900    border-sky-700    text-sky-300',     text: 'Works perfectly for distributed teams too. +1 from the APAC side.' },
]

const TYPED_TEXT = "This is exactly what we need. Let's ship it!"

// ---------- component ----------
export default function ProductDemo() {
  const [tick, setTick] = useState(0)
  return <DemoInner key={tick} onRestart={() => setTick(t => t + 1)} />
}

function DemoInner({ onRestart }: { onRestart: () => void }) {
  const [visiblePosts, setVisiblePosts] = useState<number[]>([])
  const [showTyping, setShowTyping]     = useState(false)
  const [typed, setTyped]               = useState('')
  const [submitted, setSubmitted]       = useState(false)
  const [fading, setFading]             = useState(false)

  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const ids: ReturnType<typeof setTimeout>[] = []
    const at = (ms: number, fn: () => void) => { ids.push(setTimeout(fn, ms)) }

    at(T.post1,  () => setVisiblePosts([1]))
    at(T.post2,  () => setVisiblePosts([1, 2]))
    at(T.post3,  () => setVisiblePosts([1, 2, 3]))
    at(T.typing, () => setShowTyping(true))

    at(T.type, () => {
      let i = 0
      typingRef.current = setInterval(() => {
        i++
        setTyped(TYPED_TEXT.slice(0, i))
        if (i >= TYPED_TEXT.length) clearInterval(typingRef.current!)
      }, 52)
    })

    at(T.send,  () => { clearInterval(typingRef.current!); setShowTyping(false); setSubmitted(true) })
    at(T.pause, () => setFading(true))
    at(T.reset, () => onRestart())

    return () => {
      ids.forEach(clearTimeout)
      if (typingRef.current) clearInterval(typingRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const YOU_COLOR = 'bg-emerald-900 border-emerald-700 text-emerald-300'

  return (
    <div className={`transition-opacity duration-700 ${fading ? 'opacity-0' : 'opacity-100'}`}>
      {/* Browser chrome */}
      <div className="rounded-2xl overflow-hidden border border-slate-700/60 bg-slate-950 shadow-2xl shadow-black/40">

        {/* Tab bar */}
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-900 border-b border-slate-800">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
          <div className="flex-1 mx-3">
            <div className="bg-slate-800 rounded-md px-3 py-1 text-xs text-slate-500 font-mono truncate">
              silentmeets.app/room/xK9mP2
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
            {[
              { l: 'S', c: 'bg-indigo-900 border-indigo-700 text-indigo-300' },
              { l: 'M', c: 'bg-violet-900 border-violet-700 text-violet-300' },
              { l: 'P', c: 'bg-sky-900 border-sky-700 text-sky-300' },
              { l: 'Y', c: YOU_COLOR },
            ].map(({ l, c }, i) => (
              <div key={l} style={{ zIndex: 4 - i }}
                className={`w-6 h-6 rounded-full border-2 border-slate-950 flex items-center justify-center text-xs font-bold ${c}`}>
                {l}
              </div>
            ))}
          </div>
        </div>

        {/* Thread */}
        <div className="bg-slate-950 px-5 py-4 space-y-4 h-[220px] overflow-hidden">
          {POSTS.map(post => (
            <div
              key={post.id}
              className={`flex gap-3 transition-all duration-500 ${visiblePosts.includes(post.id) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
            >
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${post.color}`}>
                {post.avatar}
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <span className="text-xs font-semibold text-slate-300 mr-2">{post.name}</span>
                <span className="text-xs text-slate-600">just now</span>
                <p className="text-xs text-slate-400 leading-relaxed mt-0.5">{post.text}</p>
              </div>
            </div>
          ))}

          {/* Submitted "You" post */}
          {submitted && (
            <div className="flex gap-3 transition-all duration-300 opacity-100 translate-y-0">
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${YOU_COLOR}`}>
                Y
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <span className="text-xs font-semibold text-slate-300 mr-2">You</span>
                <span className="text-xs text-slate-600">just now</span>
                <p className="text-xs text-slate-400 leading-relaxed mt-0.5">{TYPED_TEXT}</p>
              </div>
            </div>
          )}

          {/* Typing indicator */}
          {showTyping && !submitted && (
            <div className="flex gap-3">
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${YOU_COLOR}`}>
                Y
              </div>
              <div className="flex items-center gap-1.5 pt-2">
                <div className="flex gap-0.5 items-end h-3">
                  <span className="w-1 h-1 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-1 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 h-1 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-xs text-slate-500">You are typing…</span>
              </div>
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="border-t border-slate-800 bg-slate-900/70 px-5 py-3 flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${YOU_COLOR}`}>
            Y
          </div>
          <div className={`flex-1 px-3 py-2 rounded-xl text-xs border transition-colors ${
            submitted || !typed
              ? 'bg-slate-800 border-slate-700 text-slate-600'
              : 'bg-slate-800 border-indigo-500/40 text-slate-300'
          }`}>
            {submitted ? 'Share your thoughts… (Ctrl+Enter to send)' : typed || 'Share your thoughts… (Ctrl+Enter to send)'}
            {!submitted && typed && (
              <span className="inline-block w-0.5 h-3 bg-indigo-400 ml-0.5 animate-pulse align-middle" />
            )}
          </div>
          <button className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${submitted ? 'bg-emerald-600 scale-95' : 'bg-indigo-600'}`}>
            {submitted ? (
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
