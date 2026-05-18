'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Props = {
  shortId: string
  topic: string
}

export default function JoinForm({ shortId, topic }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`/api/rooms/${shortId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, email }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to join')

      localStorage.setItem(`room_${shortId}`, data.participant.id)
      router.push(`/room/${shortId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/40 border border-indigo-800/50 text-indigo-300 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Discussion in progress
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mb-2">You&apos;re invited to discuss</h1>
          <p className="text-indigo-300 font-medium text-lg">&ldquo;{topic}&rdquo;</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm">
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Your name <span className="text-indigo-400">*</span>
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="Enter your name to join"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Email <span className="text-slate-500 text-xs">(optional)</span>
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/50 rounded-lg px-4 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-colors"
            >
              {loading ? 'Joining...' : 'Join Discussion →'}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-xs mt-4">
          No account needed. You&apos;ll join instantly.
        </p>
      </div>
    </div>
  )
}
