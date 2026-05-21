import Link from 'next/link'
import CreateRoomForm from '@/components/CreateRoomForm'
import ProductDemo from '@/components/ProductDemo'
import NavAuth from '@/components/NavAuth'

const STEPS = [
  {
    number: '01',
    title: 'Create a room',
    desc: 'Enter your topic and an optional deadline. Your shareable room is ready in seconds.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Share the link',
    desc: 'Send the link to your team. Anyone joins instantly by entering their name — no sign-up needed.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Everyone adds ideas',
    desc: 'Participants post idea cards and leave comments. Everything updates live for everyone.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Decide & close',
    desc: 'When the discussion is done, pin a final decision and archive the room for future reference.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

const USE_CASES = [
  { emoji: '📋', title: 'Meeting alternative', desc: 'No need for everyone to be free at the same time. Ideas are collected asynchronously.' },
  { emoji: '🎯', title: 'Decision making', desc: 'Which feature ships first? Let your team vote with cards and comments.' },
  { emoji: '🧠', title: 'Brainstorming', desc: 'Everyone shares ideas without pressure. Even quiet voices get heard.' },
  { emoji: '📣', title: 'Retrospectives', desc: "Sprint done — what went well, what didn't? Gather it all with one link." },
  { emoji: '🔍', title: 'Product feedback', desc: 'Categorize user insights in a single room, organized by theme.' },
  { emoji: '🗳️', title: 'Polls & voting', desc: 'Turn options into cards, let people react and comment to reach consensus.' },
]

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0f1e]">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">S</div>
          <span className="font-semibold text-slate-100 text-lg">SilentMeets</span>
        </div>
        <NavAuth />
      </nav>

      {/* Hero */}
      <section className="px-6 pt-16 pb-12 text-center max-w-4xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-900/40 border border-indigo-800/50 text-indigo-300 text-xs font-medium mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          Meeting-free decision making
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold text-slate-100 leading-tight tracking-tight mb-6">
          Collect every opinion.
          <br />
          <span className="text-indigo-400">Skip the meeting.</span>
        </h1>

        <p className="text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto mb-4">
          Create a discussion room, share the link. Your team adds ideas and comments on their own schedule — you review everything and make the final call.
        </p>
        <p className="text-slate-500 text-base">
          No sign-up required to join. Just enter a name and you&apos;re in.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
          <a
            href="#create"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-base transition-colors shadow-lg shadow-indigo-900/30"
          >
            Create a Free Room →
          </a>
          <a
            href="#how"
            className="px-6 py-3 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-slate-100 font-medium text-base transition-colors"
          >
            How it works
          </a>
        </div>
      </section>

      {/* Product Demo */}
      <section className="px-6 pb-20 max-w-4xl mx-auto w-full">
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute inset-0 -z-10 blur-3xl opacity-20 bg-indigo-600 rounded-full scale-75" />
          <ProductDemo key="demo" />
        </div>
        <p className="text-center text-slate-600 text-sm mt-4">
          ↑ Live demo — watch how it works in real time
        </p>
      </section>

      {/* How it works */}
      <section id="how" className="px-6 py-20 border-t border-slate-800/60">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-100 mb-3">How it works in 4 steps</h2>
            <p className="text-slate-500">No complex setup. You&apos;re up and running in minutes.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, i) => (
              <div key={i} className="relative">
                {/* Connector line */}
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(100%-12px)] w-6 h-px bg-slate-700 z-10" />
                )}
                <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-900/50 border border-indigo-800/50 flex items-center justify-center text-indigo-400">
                      {step.icon}
                    </div>
                    <span className="text-2xl font-bold text-slate-700">{step.number}</span>
                  </div>
                  <h3 className="font-semibold text-slate-200 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="px-6 py-20 border-t border-slate-800/60">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-100 mb-3">When to use it</h2>
            <p className="text-slate-500">A better alternative for every conversation that would otherwise become a meeting.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {USE_CASES.map((uc, i) => (
              <div key={i} className="flex gap-4 p-5 rounded-2xl border border-slate-800/60 bg-slate-900/30 hover:border-slate-700 transition-colors">
                <span className="text-2xl shrink-0">{uc.emoji}</span>
                <div>
                  <h3 className="font-semibold text-slate-200 mb-1 text-sm">{uc.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{uc.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats / social proof */}
      <section className="px-6 py-16 border-t border-slate-800/60">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-6 text-center">
            {[
              { value: '0', label: 'Sign-ups required', sub: 'Just share the link' },
              { value: '∞', label: 'Participants', sub: 'No limits' },
              { value: '100%', label: 'Free', sub: 'No credit card' },
            ].map((s, i) => (
              <div key={i}>
                <div className="text-4xl font-bold text-indigo-400 mb-1">{s.value}</div>
                <div className="text-sm font-semibold text-slate-300">{s.label}</div>
                <div className="text-xs text-slate-600 mt-0.5">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Create Room CTA */}
      <section id="create" className="px-6 py-20 border-t border-slate-800/60">
        <div className="max-w-xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-100 mb-3">Create a room now</h2>
            <p className="text-slate-500">Your shareable discussion room is ready in under 10 seconds.</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm shadow-xl shadow-black/20">
            <CreateRoomForm />
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/60 px-6 py-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">S</div>
            <span className="text-slate-500 text-sm">SilentMeets — async discussions made simple</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/blog" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Blog</Link>
            <p className="text-slate-700 text-xs">No sign-up required · Free · Open source</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
