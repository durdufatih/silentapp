export type Room = {
  id: string
  short_id: string
  topic: string
  description: string | null
  deadline: string | null
  creator_participant_id: string
  creator_email: string | null
  final_decision: string | null
  is_archived: boolean
  created_at: string
}

export type Participant = {
  id: string
  room_id: string
  user_id: string | null
  nickname: string
  email: string | null
  is_creator: boolean
  joined_at: string
}

export type IdeaCard = {
  id: string
  room_id: string
  participant_id: string
  title: string
  description: string | null
  created_at: string
  participant?: Participant
  comment_count?: number
}

export type CardComment = {
  id: string
  card_id: string
  participant_id: string
  content: string
  created_at: string
  participant?: Participant
}
