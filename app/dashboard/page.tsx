import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import LogoutButton from './LogoutButton'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const admin = createAdminClient()

  // All rooms this user participates in
  const { data: participations } = await admin
    .from('room_participants')
    .select('id, is_creator, nickname, room:rooms(id, short_id, topic, deadline, is_archived, final_decision, created_at)')
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false })

  const rooms = (participations || []).map(p => ({
    participantId: p.id,
    isCreator: p.is_creator,
    nickname: p.nickname,
    ...(p.room as unknown as { id: string; short_id: string; topic: string; deadline: string | null; is_archived: boolean; final_decision: string | null; created_at: string }),
  }))

  const created = rooms.filter(r => r.isCreator)
  const joined = rooms.filter(r => !r.isCreator)

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="px-6 py-4 border-b border-slate-800 flex items-center justify-between max-w-5xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">S</div>
          <span className="font-semibold text-slate-100">SyncMeets</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-slate-500 text-sm hidden sm:block">{user.email}</span>
          <LogoutButton />
          <Link
            href="/"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
          >
            + New Room
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-slate-100 mb-8">My Rooms</h1>

        {rooms.length === 0 && (
          <div className="text-center py-20 text-slate-600">
            <p className="text-lg font-medium mb-2">No rooms yet</p>
            <p className="text-sm mb-6">Create your first discussion room to get started.</p>
            <Link href="/" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors">
              Create a Room →
            </Link>
          </div>
        )}

        {created.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Rooms I created</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {created.map(room => (
                <RoomCard key={room.short_id} room={room} />
              ))}
            </div>
          </section>
        )}

        {joined.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Rooms I joined</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {joined.map(room => (
                <RoomCard key={room.short_id} room={room} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

function RoomCard({ room }: {
  room: {
    short_id: string; topic: string; deadline: string | null
    is_archived: boolean; final_decision: string | null; created_at: string; nickname: string
  }
}) {
  return (
    <Link
      href={`/room/${room.short_id}`}
      className="block p-5 rounded-2xl border border-slate-700/60 bg-slate-900/50 hover:border-indigo-600/50 hover:bg-slate-800/50 transition-all group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-slate-100 leading-snug group-hover:text-indigo-300 transition-colors line-clamp-2">
          {room.topic}
        </h3>
        {room.is_archived ? (
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 text-xs">Archived</span>
        ) : (
          <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-400 text-xs">
            <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
            Active
          </span>
        )}
      </div>
      {room.final_decision && (
        <p className="text-xs text-emerald-400/80 mb-2 line-clamp-1">✓ {room.final_decision}</p>
      )}
      <div className="flex items-center gap-3 text-xs text-slate-600 mt-3">
        <span>{format(new Date(room.created_at), 'MMM d, yyyy')}</span>
        {room.deadline && (
          <span>· Due {format(new Date(room.deadline), 'MMM d')}</span>
        )}
        <span>· as {room.nickname}</span>
      </div>
    </Link>
  )
}
