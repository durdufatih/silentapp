import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { final_decision, participant_id } = body

    if (!final_decision?.trim()) {
      return NextResponse.json({ error: 'Decision text is required' }, { status: 400 })
    }

    const supabase = createAdminClient()

    const { data: room } = await supabase
      .from('rooms')
      .select('id, creator_participant_id')
      .eq('short_id', id)
      .single()

    if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    if (room.creator_participant_id !== participant_id) {
      return NextResponse.json({ error: 'Only the room creator can set the final decision' }, { status: 403 })
    }

    const { data: updated, error } = await supabase
      .from('rooms')
      .update({
        final_decision: final_decision.trim(),
        is_archived: true,
      })
      .eq('id', room.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ room: updated })
  } catch (error) {
    console.error('Decision error:', error)
    return NextResponse.json({ error: 'Failed to set decision' }, { status: 500 })
  }
}
