import { createAdminClient } from '@/lib/supabase/admin'
import { nanoid } from 'nanoid'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { topic, description, deadline, nickname, email } = body

    if (!topic?.trim() || !nickname?.trim()) {
      return NextResponse.json({ error: 'Topic and nickname are required' }, { status: 400 })
    }

    const supabase = createAdminClient()
    const shortId = nanoid(8)

    // Create room first with placeholder creator id
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert({
        short_id: shortId,
        topic: topic.trim(),
        description: description?.trim() || null,
        deadline: deadline || null,
        creator_participant_id: 'pending',
        creator_email: email?.trim() || null,
      })
      .select()
      .single()

    if (roomError) throw roomError

    // Create creator participant
    const { data: participant, error: participantError } = await supabase
      .from('room_participants')
      .insert({
        room_id: room.id,
        nickname: nickname.trim(),
        email: email?.trim() || null,
        is_creator: true,
      })
      .select()
      .single()

    if (participantError) throw participantError

    // Update room with actual creator participant id
    await supabase
      .from('rooms')
      .update({ creator_participant_id: participant.id })
      .eq('id', room.id)

    return NextResponse.json({ room, participant })
  } catch (error) {
    console.error('Create room error:', error)
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 })
  }
}
