import CreateRoomForm from '@/components/CreateRoomForm'
import ProductDemo from '@/components/ProductDemo'

const STEPS = [
  {
    number: '01',
    title: 'Bir oda aç',
    desc: 'Tartışmak istediğin konuyu yaz, isteğe bağlı son tarih belirle. 10 saniyede hazır.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Linki paylaş',
    desc: 'Oluşan linki ekibinle paylaş. Herkes linke tıklayıp sadece adını yazarak katılır — kayıt yok.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Herkes fikir ekler',
    desc: 'Katılımcılar kart ekler, kartlara yorum bırakır. Her şey anlık güncellenir.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Karar ver & kapat',
    desc: 'Tartışma bitince "Final Karar" yaz, oda arşivlenir. Geçmişe istediğin zaman bakarsın.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

const USE_CASES = [
  { emoji: '📋', title: 'Toplantı alternatifleri', desc: 'Herkesin aynı anda müsait olmasına gerek yok. Fikirler async toplanır.' },
  { emoji: '🎯', title: 'Karar alma', desc: 'Hangi özelliği önce yapacaksınız? Takımın oyunu kart kartına görünür.' },
  { emoji: '🧠', title: 'Beyin fırtınası', desc: 'Herkes fikrini çekinmeden yazar. Sessiz katılımcılar da konuşur.' },
  { emoji: '📣', title: 'Retrospektif', desc: 'Sprint bitti, ne iyi gitti ne kötü? Tek link ile toplanır.' },
  { emoji: '🔍', title: 'Ürün geri bildirimi', desc: 'Kullanıcı görüşlerini tek bir odada kategorize et.' },
  { emoji: '🗳️', title: 'Anket & oylama', desc: 'Fikirlerinizi kartlara taşıyın, yorumlarla olgunlaştırın.' },
]

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0f1e]">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">S</div>
          <span className="font-semibold text-slate-100 text-lg">SyncMeets</span>
        </div>
        <a
          href="#create"
          className="text-sm font-medium px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
        >
          Oda Oluştur →
        </a>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-16 pb-12 text-center max-w-4xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-900/40 border border-indigo-800/50 text-indigo-300 text-xs font-medium mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          Toplantısız karar alma aracı
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold text-slate-100 leading-tight tracking-tight mb-6">
          Herkesin fikrine ulaş.
          <br />
          <span className="text-indigo-400">Toplantı olmadan.</span>
        </h1>

        <p className="text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto mb-4">
          Bir tartışma odası aç, linki paylaş. Ekibin kendi zamanında fikir ekler, yorum yapar — sen de en sonda kararı verip odayı kapatırsın.
        </p>
        <p className="text-slate-500 text-base">
          Katılmak için kayıt gerekmez. Sadece isim yaz, katıl.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
          <a
            href="#create"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-base transition-colors shadow-lg shadow-indigo-900/30"
          >
            Ücretsiz Oda Aç →
          </a>
          <a
            href="#how"
            className="px-6 py-3 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-slate-100 font-medium text-base transition-colors"
          >
            Nasıl çalışır?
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
          ↑ Canlı demo — gerçek zamanlı nasıl çalıştığını görüyorsunuz
        </p>
      </section>

      {/* How it works */}
      <section id="how" className="px-6 py-20 border-t border-slate-800/60">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-100 mb-3">4 adımda nasıl çalışır?</h2>
            <p className="text-slate-500">Karmaşık araçlara gerek yok. Dakikalar içinde başlarsınız.</p>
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
            <h2 className="text-3xl font-bold text-slate-100 mb-3">Ne zaman kullanırsınız?</h2>
            <p className="text-slate-500">Toplantıya dönüşmesi gereken her konuşma için alternatif.</p>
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
              { value: '0', label: 'Kayıt gerekmez', sub: 'Sadece link paylaş' },
              { value: '∞', label: 'Katılımcı', sub: 'Sınır yok' },
              { value: '100%', label: 'Ücretsiz', sub: 'Kredi kartı yok' },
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
            <h2 className="text-3xl font-bold text-slate-100 mb-3">Hemen bir oda aç</h2>
            <p className="text-slate-500">10 saniye içinde paylaşılabilir bir tartışma odası hazır.</p>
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
            <span className="text-slate-500 text-sm">SyncMeets — async tartışmayı kolaylaştırır</span>
          </div>
          <p className="text-slate-700 text-xs">Kayıt gerektirmez · Ücretsiz · Açık kaynak</p>
        </div>
      </footer>
    </div>
  )
}
