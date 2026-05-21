'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import Link from 'next/link'

type Props = {
  shortId: string
  topic: string
}

export default function JoinForm({ shortId, topic }: Props) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null)
      if (data.user) {
        setNickname(data.user.email?.split('@')[0] ?? '')
        setEmail(data.user.email ?? '')
      }
      setAuthChecked(true)
    })
  }, [])

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`/api/rooms/${shortId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: nickname || email.split('@')[0] || 'Guest', email }),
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

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">S</div>
            <span className="font-semibold text-slate-100">SilentMeets</span>
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/40 border border-indigo-800/50 text-indigo-300 text-xs font-medium mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Discussion in progress
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mb-2">You&apos;re invited to discuss</h1>
          <p className="text-indigo-300 font-medium">&ldquo;{topic}&rdquo;</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm">
          {user ? (
            /* Logged-in user: just pick a nickname */
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-800/40 rounded-lg px-3 py-2 mb-4">
                <span>Signed in as <span className="text-slate-300">{user.email}</span></span>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Display name in this room
                </label>
                <input
                  type="text"
                  required
                  placeholder="How should we call you?"
                  value={nickname}
                  onChange={e => setNickname(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold transition-colors"
              >
                {loading ? 'Joining...' : 'Join Discussion →'}
              </button>
            </form>
          ) : (
            /* Guest: nickname + optional email, plus sign-in link */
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
                  Email <span className="text-slate-500 text-xs">(optional — to find this room later)</span>
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold transition-colors"
              >
                {loading ? 'Joining...' : 'Join Discussion →'}
              </button>

              <div className="pt-3 border-t border-slate-800 text-center text-sm text-slate-500">
                Have an account?{' '}
                <Link
                  href={`/login?next=/room/${shortId}/join`}
                  className="text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  Sign in
                </Link>
                {' '}to track your rooms
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
