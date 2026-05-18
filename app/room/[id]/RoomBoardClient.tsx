'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import RoomBoard from '@/components/RoomBoard'
import { createClient } from '@/lib/supabase/client'
import { IdeaCard, Participant, Room } from '@/lib/types'

type Props = {
  room: Room
  initialCards: IdeaCard[]
  initialParticipants: Participant[]
  shortId: string
}

export default function RoomBoardClient({ room, initialCards, initialParticipants, shortId }: Props) {
  const router = useRouter()
  const [participantId, setParticipantId] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    async function resolve() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        // Find participant record linked to this auth user in this room
        const { data: participant } = await supabase
          .from('room_participants')
          .select('id')
          .eq('room_id', room.id)
          .eq('user_id', user.id)
          .maybeSingle()

        if (participant) {
          // Also keep localStorage in sync
          localStorage.setItem(`room_${shortId}`, participant.id)
          setParticipantId(participant.id)
          setChecked(true)
          return
        }
      }

      // Fall back to localStorage (guest session)
      const stored = localStorage.getItem(`room_${shortId}`)
      if (stored) {
        setParticipantId(stored)
      } else {
        router.replace(`/room/${shortId}/join`)
        return
      }
      setChecked(true)
    }

    resolve()
  }, [shortId, room.id, router])

  if (!checked || !participantId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <RoomBoard
      initialRoom={room}
      initialCards={initialCards}
      initialParticipants={initialParticipants}
      participantId={participantId}
    />
  )
}
