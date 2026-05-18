import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { nickname, email } = body

    if (!nickname?.trim()) {
      return NextResponse.json({ error: 'Nickname is required' }, { status: 400 })
    }

    // Get auth user from session (if signed in)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const admin = createAdminClient()

    const { data: room } = await admin
      .from('rooms')
      .select('id')
      .eq('short_id', id)
      .single()

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    // If user is logged in and already has a participant record, return it
    if (user) {
      const { data: existing } = await admin
        .from('room_participants')
        .select('*')
        .eq('room_id', room.id)
        .eq('user_id', user.id)
        .maybeSingle()

      if (existing) {
        return NextResponse.json({ participant: existing })
      }
    }

    const { data: participant, error } = await admin
      .from('room_participants')
      .insert({
        room_id: room.id,
        user_id: user?.id || null,
        nickname: nickname.trim(),
        email: email?.trim() || user?.email || null,
        is_creator: false,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ participant })
  } catch (error) {
    console.error('Join room error:', error)
    return NextResponse.json({ error: 'Failed to join room' }, { status: 500 })
  }
}
