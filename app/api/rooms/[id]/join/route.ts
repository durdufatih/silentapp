import { createAdminClient } from '@/lib/supabase/admin'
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

    const supabase = createAdminClient()

    const { data: room } = await supabase
      .from('rooms')
      .select('id')
      .eq('short_id', id)
      .single()

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    const { data: participant, error } = await supabase
      .from('room_participants')
      .insert({
        room_id: room.id,
        nickname: nickname.trim(),
        email: email?.trim() || null,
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
