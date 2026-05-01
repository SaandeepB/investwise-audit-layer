'use client'
import Link from 'next/link'

const FEATURES = [
  {
    icon: '🎯',
    title: 'Goal-First Onboarding',
    desc: 'Answer 5 plain-language questions. No finance jargon needed.',
  },
  {
    icon: '📊',
    title: 'Unified Dashboard',
    desc: 'See stocks and mutual funds together with a clear health score and risk meter.',
  },
  {
    icon: '⚡',
    title: 'Scenario Simulator',
    desc: 'Ask "what if markets drop 20%?" and get a calm, clear plan — not panic.',
  },
  {
    icon: '🔍',
    title: 'Radical Transparency',
    desc: 'Every recommendation explains why, what it costs, and the tax impact.',
  },
]

const DEMO_PERSONAS = [
  { id: 'aggressive_tech', label: 'Alex', tag: 'Young Professional', desc: '30-yr horizon, growth-focused, taxable account', color: 'emerald' },
  { id: 'balanced_retirement', label: 'Jamie', tag: 'Mid-Career Saver', desc: '18-yr horizon, balanced, Traditional IRA', color: 'blue' },
  { id: 'conservative_near_retirement', label: 'Morgan', tag: 'Near Retirement', desc: '4-yr horizon, conservative, may need 20% soon', color: 'purple' },
]

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="text-center py-12 space-y-6">
        <div className="inline-block bg-emerald-50 text-emerald-700 text-sm font-medium px-4 py-1.5 rounded-full border border-emerald-200">
          Hackathon Demo — Scenario-Driven Portfolio Coaching
        </div>
        <h1 className="text-5xl font-bold text-slate-900 leading-tight">
          Your calm guide through<br />
          <span className="text-emerald-600">market uncertainty</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto">
          InvestWise helps ordinary investors understand where their money is,
          what risk they&apos;re taking, and exactly what to do next — in plain English.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/onboarding" className="btn-primary text-base px-8 py-4 rounded-2xl">
            Get Started Free
          </Link>
          <Link href="/dashboard" className="btn-secondary text-base px-8 py-4 rounded-2xl border border-slate-200">
            View Demo Dashboard
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {FEATURES.map((f) => (
          <div key={f.title} className="card space-y-3 hover:shadow-md transition-shadow">
            <div className="text-3xl">{f.icon}</div>
            <h3 className="font-semibold text-slate-800">{f.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Demo Personas */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800">Try a demo portfolio</h2>
          <p className="text-slate-500 mt-2">See InvestWise in action with realistic portfolios</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_PERSONAS.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard?demo=${p.id}`}
              className="card hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer space-y-3 block"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-${p.color}-100 flex items-center justify-center font-bold text-${p.color}-700`}>
                  {p.label[0]}
                </div>
                <div>
                  <div className="font-semibold text-slate-800">{p.label}</div>
                  <div className="text-xs text-slate-500">{p.tag}</div>
                </div>
              </div>
              <p className="text-sm text-slate-600">{p.desc}</p>
              <div className="text-emerald-600 text-sm font-medium">Explore portfolio →</div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-emerald-50 rounded-3xl p-10 space-y-8">
        <h2 className="text-2xl font-bold text-slate-800 text-center">How InvestWise works</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
          {[
            { step: '1', text: 'Answer 5 simple questions about your goals and comfort' },
            { step: '→', text: '', arrow: true },
            { step: '2', text: 'See your portfolio health score and risk level at a glance' },
            { step: '→', text: '', arrow: true },
            { step: '3', text: 'Pick a "what-if" scenario and get a plain-English action plan' },
          ].map((item, i) =>
            item.arrow ? (
              <div key={i} className="text-emerald-400 text-2xl text-center hidden md:block">→</div>
            ) : (
              <div key={i} className="bg-white rounded-2xl p-5 space-y-2 text-center shadow-sm">
                <div className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold mx-auto">
                  {item.step}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{item.text}</p>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  )
}
