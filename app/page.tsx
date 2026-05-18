import CreateRoomForm from '@/components/CreateRoomForm'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="px-4 py-4 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">S</div>
          <span className="font-semibold text-slate-100">SyncMeets</span>
        </div>
        <a
          href="https://github.com"
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open source
        </a>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/40 border border-indigo-800/50 text-indigo-300 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Async-first discussions
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-100 leading-tight tracking-tight mb-4">
            Share a link.
            <br />
            <span className="text-indigo-400">Collect ideas together.</span>
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-xl mx-auto">
            Create a discussion room in seconds. Share the link. Anyone joins instantly with just their name — no signup required.
          </p>
        </div>

        {/* Create Room Card */}
        <div className="w-full max-w-lg bg-slate-900/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm shadow-xl shadow-black/20">
          <h2 className="text-lg font-semibold text-slate-200 mb-5">Create a Discussion Room</h2>
          <CreateRoomForm />
        </div>

        {/* Features */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl w-full text-center">
          {[
            { icon: '⚡', title: 'Instant join', desc: 'Anyone joins with just a nickname. Zero friction.' },
            { icon: '🔴', title: 'Live updates', desc: 'Ideas and comments appear in real-time for everyone.' },
            { icon: '✓', title: 'Final decision', desc: 'Pin a decision summary and archive when done.' },
          ].map(f => (
            <div key={f.title} className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/60">
              <div className="text-2xl mb-2">{f.icon}</div>
              <h3 className="font-semibold text-slate-200 text-sm mb-1">{f.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="text-center py-6 text-slate-700 text-xs">
        SyncMeets — async discussions made simple
      </footer>
    </div>
  )
}
