'use client'

import posthog from 'posthog-js'
import { PostHogProvider } from 'posthog-js/react'
import { useEffect } from 'react'

export default function PHProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com'
    if (!key) return
    posthog.init(key, {
      api_host: host,
      capture_pageview: false, // Next.js router'ı takip ediyoruz aşağıda
      capture_pageleave: true,
      persistence: 'localStorage',
    })
  }, [])

  return <PostHogProvider client={posthog}>{children}</PostHogProvider>
}
