import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { nanoid } from 'nanoid'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { topic, description, deadline, nickname, email } = body

    if (!topic?.trim()) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 })
    }

    // Get auth user from session (if signed in)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Nickname fallback: provided > email prefix > 'Creator'
    const resolvedNickname = nickname?.trim()
      || user?.email?.split('@')[0]
      || 'Creator'

    const admin = createAdminClient()
    const shortId = nanoid(8)

    const { data: room, error: roomError } = await admin
      .from('rooms')
      .insert({
        short_id: shortId,
        topic: topic.trim(),
        description: description?.trim() || null,
        deadline: deadline || null,
        creator_participant_id: 'pending',
        creator_email: email?.trim() || user?.email || null,
      })
      .select()
      .single()

    if (roomError) throw roomError

    const { data: participant, error: participantError } = await admin
      .from('room_participants')
      .insert({
        room_id: room.id,
        user_id: user?.id || null,
        nickname: resolvedNickname,
        email: email?.trim() || user?.email || null,
        is_creator: true,
      })
      .select()
      .single()

    if (participantError) throw participantError

    await admin
      .from('rooms')
      .update({ creator_participant_id: participant.id })
      .eq('id', room.id)

    return NextResponse.json({ room, participant })
  } catch (error) {
    console.error('Create room error:', error)
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 })
  }
}
