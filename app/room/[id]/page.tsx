import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { IdeaCard, Participant, Room } from '@/lib/types'
import RoomBoardClient from './RoomBoardClient'

type Props = {
  params: Promise<{ id: string }>
}

export default async function RoomPage({ params }: Props) {
  const { id } = await params
  const supabase = createAdminClient()

  const { data: room } = await supabase
    .from('rooms')
    .select('*')
    .eq('short_id', id)
    .single()

  if (!room) {
    redirect('/')
  }

  const [{ data: cards }, { data: participants }] = await Promise.all([
    supabase
      .from('idea_cards')
      .select('*, participant:room_participants(id, nickname)')
      .eq('room_id', room.id)
      .order('created_at', { ascending: true }),
    supabase
      .from('room_participants')
      .select('*')
      .eq('room_id', room.id)
      .order('joined_at', { ascending: true }),
  ])

  return (
    <RoomBoardClient
      room={room as Room}
      initialCards={(cards || []) as IdeaCard[]}
      initialParticipants={(participants || []) as Participant[]}
      shortId={id}
    />
  )
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const supabase = createAdminClient()
  const { data: room } = await supabase.from('rooms').select('topic').eq('short_id', id).single()

  return {
    title: room ? `${room.topic} — SilentMeets` : 'SilentMeets',
  }
}
