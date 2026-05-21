import Link from 'next/link'
import { posts } from '@/lib/blog'
import { format } from 'date-fns'
import NavAuth from '@/components/NavAuth'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Blog — SilentMeets',
  description: 'Practical guides on async team communication, reducing meetings, and making better decisions without calendar overhead.',
}

export default function BlogPage() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0f1e]">
      <nav className="px-6 py-4 flex items-center justify-between max-w-4xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">S</div>
          <span className="font-semibold text-slate-100 text-lg">SilentMeets</span>
        </Link>
        <NavAuth />
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-16 w-full flex-1">
        <header className="mb-14">
          <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-3">Blog</p>
          <h1 className="text-4xl font-bold text-slate-100 mb-4">Async work, better decisions</h1>
          <p className="text-slate-400 text-lg max-w-xl">
            Practical guides for teams that want to communicate clearly, decide faster, and get their workday back from pointless meetings.
          </p>
        </header>

        <div className="grid gap-6">
          {sorted.map(post => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block p-6 rounded-2xl border border-slate-800/60 bg-slate-900/30 hover:border-indigo-600/40 hover:bg-slate-800/30 transition-all"
            >
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {post.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded-full bg-indigo-900/40 border border-indigo-800/40 text-indigo-400 text-xs">
                    {tag}
                  </span>
                ))}
                <span className="text-xs text-slate-600 ml-auto">
                  {format(new Date(post.date), 'MMM d, yyyy')} · {post.readingTime} min read
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-100 group-hover:text-indigo-300 transition-colors leading-snug mb-2">
                {post.title}
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">
                {post.description}
              </p>

              <span className="inline-flex items-center gap-1 mt-4 text-sm text-indigo-400 group-hover:text-indigo-300 transition-colors font-medium">
                Read article
                <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-800/60 px-6 py-8 mt-auto">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <span className="text-slate-600 text-sm">SilentMeets — async discussions made simple</span>
          <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
            Create a room →
          </Link>
        </div>
      </footer>
    </div>
  )
}
