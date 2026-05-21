import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import JoinForm from '@/components/JoinForm'

type Props = {
  params: Promise<{ id: string }>
}

export default async function JoinPage({ params }: Props) {
  const { id } = await params
  const supabase = createAdminClient()

  const { data: room } = await supabase
    .from('rooms')
    .select('short_id, topic, is_archived')
    .eq('short_id', id)
    .single()

  if (!room) redirect('/')

  return <JoinForm shortId={room.short_id} topic={room.topic} />
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const supabase = createAdminClient()
  const { data: room } = await supabase.from('rooms').select('topic').eq('short_id', id).single()

  return {
    title: room ? `Join "${room.topic}" — SilentMeets` : 'Join — SilentMeets',
  }
}
