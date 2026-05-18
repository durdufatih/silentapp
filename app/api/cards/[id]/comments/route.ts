import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('card_comments')
    .select('*, participant:room_participants(id, nickname)')
    .eq('card_id', id)
    .order('created_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ comments: data })
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { content, participant_id } = body

    if (!content?.trim() || !participant_id) {
      return NextResponse.json({ error: 'Content and participant_id are required' }, { status: 400 })
    }

    const supabase = createAdminClient()

    // Verify the card exists and get room info for notification
    const { data: card } = await supabase
      .from('idea_cards')
      .select('id, title, room_id, rooms(short_id, creator_participant_id)')
      .eq('id', id)
      .single()

    if (!card) return NextResponse.json({ error: 'Card not found' }, { status: 404 })

    const { data: comment, error } = await supabase
      .from('card_comments')
      .insert({
        card_id: id,
        participant_id,
        content: content.trim(),
      })
      .select('*, participant:room_participants(id, nickname)')
      .single()

    if (error) throw error

    // Fire-and-forget notification
    const rooms = card.rooms as unknown as { short_id: string; creator_participant_id: string } | null
    if (rooms?.short_id) {
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      fetch(`${baseUrl}/api/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: card.room_id,
          short_id: rooms.short_id,
          type: 'comment',
          actor: comment.participant?.nickname,
          title: card.title,
        }),
      }).catch(() => {})
    }

    return NextResponse.json({ comment })
  } catch (error) {
    console.error('Add comment error:', error)
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 })
  }
}
