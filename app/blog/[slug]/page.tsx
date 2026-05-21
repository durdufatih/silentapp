import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPost, getAllSlugs, posts } from '@/lib/blog'
import { format } from 'date-fns'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Metadata } from 'next'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return getAllSlugs().map(slug => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return {}

  const url = `https://silentmeets.app/blog/${post.slug}`

  return {
    title: `${post.title} — SilentMeets`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      url,
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
    alternates: { canonical: url },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()

  const related = posts
    .filter(p => p.slug !== post.slug && p.tags.some(t => post.tags.includes(t)))
    .slice(0, 2)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { '@type': 'Organization', name: 'SilentMeets' },
    publisher: { '@type': 'Organization', name: 'SilentMeets', url: 'https://silentmeets.app' },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen flex flex-col bg-[#0a0f1e]">
        {/* Nav */}
        <nav className="px-6 py-4 border-b border-slate-800/40 sticky top-0 bg-[#0a0f1e]/80 backdrop-blur-sm z-10">
          <div className="max-w-3xl mx-auto flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">S</div>
              <span className="font-semibold text-slate-100">SilentMeets</span>
            </Link>
            <span className="text-slate-700 text-sm hidden sm:block">/</span>
            <Link href="/blog" className="text-slate-500 hover:text-slate-300 text-sm transition-colors hidden sm:block">
              Blog
            </Link>
          </div>
        </nav>

        <main className="max-w-3xl mx-auto px-6 py-14 w-full flex-1">
          {/* Header */}
          <header className="mb-12">
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {post.tags.map(tag => (
                <span key={tag} className="px-2 py-0.5 rounded-full bg-indigo-900/40 border border-indigo-800/40 text-indigo-400 text-xs">
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-4xl font-bold text-slate-100 leading-tight mb-4">
              {post.title}
            </h1>

            <p className="text-xl text-slate-400 leading-relaxed mb-6">
              {post.description}
            </p>

            <div className="flex items-center gap-3 text-sm text-slate-600">
              <span>{format(new Date(post.date), 'MMMM d, yyyy')}</span>
              <span>·</span>
              <span>{post.readingTime} min read</span>
            </div>
          </header>

          {/* Content */}
          <div className="prose prose-invert prose-slate max-w-none
            prose-headings:text-slate-100 prose-headings:font-bold
            prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
            prose-h3:text-lg prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-indigo-300
            prose-p:text-slate-400 prose-p:leading-relaxed prose-p:my-4
            prose-strong:text-slate-200 prose-strong:font-semibold
            prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:text-indigo-300
            prose-hr:border-slate-800 prose-hr:my-10
            prose-ul:text-slate-400 prose-li:my-1
            prose-blockquote:border-indigo-700 prose-blockquote:text-slate-400">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {post.content}
            </ReactMarkdown>
          </div>

          {/* CTA */}
          <div className="mt-16 p-8 rounded-2xl bg-indigo-900/20 border border-indigo-800/40 text-center">
            <h2 className="text-2xl font-bold text-slate-100 mb-2">Ready to skip the meeting?</h2>
            <p className="text-slate-400 mb-6">Create a discussion room in seconds. Share the link. Your team contributes on their own schedule.</p>
            <Link
              href="/#create"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors"
            >
              Create a Free Room →
            </Link>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div className="mt-16">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-5">Related articles</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {related.map(p => (
                  <Link
                    key={p.slug}
                    href={`/blog/${p.slug}`}
                    className="group p-5 rounded-xl border border-slate-800/60 bg-slate-900/30 hover:border-indigo-600/40 transition-all"
                  >
                    <h4 className="font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors leading-snug mb-2 text-sm">
                      {p.title}
                    </h4>
                    <span className="text-xs text-slate-600">{p.readingTime} min read</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Back */}
          <div className="mt-10">
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              All articles
            </Link>
          </div>
        </main>
      </div>
    </>
  )
}
