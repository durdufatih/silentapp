import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, description, participant_id } = body

    if (!title?.trim() || !participant_id) {
      return NextResponse.json({ error: 'Title and participant_id are required' }, { status: 400 })
    }

    const supabase = createAdminClient()

    const { data: room } = await supabase
      .from('rooms')
      .select('id, is_archived')
      .eq('short_id', id)
      .single()

    if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    if (room.is_archived) return NextResponse.json({ error: 'Room is archived' }, { status: 403 })

    const { data: card, error } = await supabase
      .from('idea_cards')
      .insert({
        room_id: room.id,
        participant_id,
        title: title.trim(),
        description: description?.trim() || null,
      })
      .select('*, participant:room_participants(id, nickname)')
      .single()

    if (error) throw error

    // Fire-and-forget email notification
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    fetch(`${baseUrl}/api/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        room_id: room.id,
        short_id: id,
        type: 'card',
        actor: card.participant?.nickname,
        title,
      }),
    }).catch(() => {})

    return NextResponse.json({ card })
  } catch (error) {
    console.error('Add card error:', error)
    return NextResponse.json({ error: 'Failed to add card' }, { status: 500 })
  }
}
