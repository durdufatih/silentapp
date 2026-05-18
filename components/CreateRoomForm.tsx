'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function CreateRoomForm() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [authChecked, setAuthChecked] = useState(false)

  // Auth form state (shown when not logged in)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')

  // Room form state
  const [topic, setTopic] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [nickname, setNickname] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setAuthChecked(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    setAuthLoading(true)
    const supabase = createClient()

    const fn = authMode === 'signup'
      ? supabase.auth.signUp({ email, password })
      : supabase.auth.signInWithPassword({ email, password })

    const { data, error } = await fn
    if (error) { setAuthError(error.message); setAuthLoading(false); return }
    setUser(data.user ?? null)
    setAuthLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, description, deadline, nickname: nickname || user?.email?.split('@')[0] || 'Creator', email: user?.email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create room')

      localStorage.setItem(`room_${data.room.short_id}`, data.participant.id)
      router.push(`/room/${data.room.short_id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  if (!authChecked) {
    return <div className="h-32 flex items-center justify-center"><div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      {/* Auth section — shown when not logged in */}
      {!user && (
        <div className="bg-indigo-950/40 border border-indigo-800/40 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-indigo-300">
              {authMode === 'signup' ? 'Create an account to save your rooms' : 'Sign in to your account'}
            </p>
            <button
              type="button"
              onClick={() => { setAuthMode(m => m === 'signup' ? 'login' : 'signup'); setAuthError('') }}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline"
            >
              {authMode === 'signup' ? 'Already have one? Sign in' : 'New here? Sign up'}
            </button>
          </div>
          <form onSubmit={handleAuth} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="px-3 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="px-3 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
            {authError && <p className="text-red-400 text-xs">{authError}</p>}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              {authLoading ? '...' : authMode === 'signup' ? 'Create account & continue' : 'Sign in & continue'}
            </button>
          </form>
        </div>
      )}

      {/* Logged-in indicator */}
      {user && (
        <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-800/40 rounded-lg px-3 py-2">
          <span>Signed in as <span className="text-slate-300">{user.email}</span></span>
          <button onClick={() => { createClient().auth.signOut(); setUser(null) }} className="text-slate-600 hover:text-slate-400">Sign out</button>
        </div>
      )}

      {/* Room creation form */}
      <form onSubmit={handleCreate} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Topic / Question <span className="text-indigo-400">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="What should we discuss?"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Description <span className="text-slate-500 text-xs">(Markdown supported)</span>
          </label>
          <textarea
            rows={3}
            placeholder="Provide context, background info, or constraints..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Deadline <span className="text-slate-500 text-xs">(optional)</span>
          </label>
          <input
            type="datetime-local"
            value={deadline}
            onChange={e => setDeadline(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition [color-scheme:dark]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Your display name in this room
          </label>
          <input
            type="text"
            placeholder={user ? (user.email?.split('@')[0] ?? 'Your name') : 'Your name'}
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
          />
        </div>

        {error && (
          <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/50 rounded-lg px-4 py-2">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !topic.trim()}
          className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-colors shadow-lg shadow-indigo-900/30"
        >
          {loading ? 'Creating room...' : 'Create Discussion Room →'}
        </button>
      </form>
    </div>
  )
}
