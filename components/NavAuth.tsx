'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'

export default function NavAuth() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (user) {
    return (
      <Link
        href="/dashboard"
        className="text-sm font-medium px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-slate-100 transition-colors"
      >
        My Rooms
      </Link>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className="text-sm text-slate-400 hover:text-slate-200 transition-colors px-3 py-2">
        Sign in
      </Link>
      <Link
        href="#create"
        className="text-sm font-medium px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
      >
        Create Room →
      </Link>
    </div>
  )
}
