'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import RoomBoard from '@/components/RoomBoard'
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
    const stored = localStorage.getItem(`room_${shortId}`)
    if (stored) {
      setParticipantId(stored)
    } else {
      router.replace(`/room/${shortId}/join`)
    }
    setChecked(true)
  }, [shortId, router])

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
