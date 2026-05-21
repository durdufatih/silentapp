import { createAdminClient } from '@/lib/supabase/admin'
import { Resend } from 'resend'
import { NextRequest, NextResponse } from 'next/server'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    if (!process.env.RESEND_API_KEY) return NextResponse.json({ ok: true })

    const body = await request.json()
    const { room_id, short_id, type, actor, title } = body

    const supabase = createAdminClient()
    const { data: room } = await supabase
      .from('rooms')
      .select('topic, creator_email, creator_participant_id')
      .eq('id', room_id)
      .single()

    if (!room?.creator_email) return NextResponse.json({ ok: true })

    const roomUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/room/${short_id}`
    const subject =
      type === 'card'
        ? `New idea in "${room.topic}": ${title}`
        : `New comment on "${title}" in your room`

    const html = `
      <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0a0f1e;color:#e2e8f0;border-radius:12px">
        <h2 style="color:#818cf8;margin-top:0">SilentMeets Activity</h2>
        <p><strong>${actor}</strong> ${type === 'card' ? 'added a new idea' : 'left a comment'} in your discussion room <strong>"${room.topic}"</strong>.</p>
        ${type === 'card' ? `<p>Idea: <em>${title}</em></p>` : `<p>On card: <em>${title}</em></p>`}
        <a href="${roomUrl}" style="display:inline-block;margin-top:16px;padding:10px 20px;background:#4f46e5;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">View Room →</a>
        <p style="margin-top:24px;font-size:12px;color:#64748b">You're receiving this because you created this room.</p>
      </div>
    `

    await resend.emails.send({
      from: 'SilentMeets <noreply@silentmeets.app>',
      to: room.creator_email,
      subject,
      html,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Notify error:', error)
    return NextResponse.json({ ok: false })
  }
}
