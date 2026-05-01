'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const GOALS = [
  { value: 'retirement', label: 'Retirement', icon: '🏖️', desc: 'Build wealth for my future self' },
  { value: 'house', label: 'Buy a Home', icon: '🏡', desc: 'Save for a down payment' },
  { value: 'education', label: 'Education', icon: '🎓', desc: "Fund a child's or my own education" },
  { value: 'wealth', label: 'General Wealth', icon: '📈', desc: 'Grow my savings over time' },
]

const HORIZONS = [
  { value: 3, label: 'Less than 5 years', sub: 'Short-term' },
  { value: 10, label: '5–15 years', sub: 'Medium-term' },
  { value: 20, label: '15–25 years', sub: 'Long-term' },
  { value: 35, label: '25+ years', sub: 'Very long-term' },
]

const RISK_OPTIONS = [
  { value: 'sleep_well', label: 'Sleep well at night', desc: 'I prefer safety over high returns. I would be very uncomfortable seeing my balance drop significantly.', icon: '😴' },
  { value: 'some_ups_downs', label: 'Some ups and downs', desc: "I can handle moderate swings if it means better long-term growth. I won't panic if the market dips 10–15%.", icon: '⚖️' },
  { value: 'grow_fast', label: 'Grow as fast as possible', desc: "I understand markets fluctuate. I'm comfortable with larger swings for higher long-term potential.", icon: '🚀' },
]

const ACCOUNT_TYPES = [
  { value: 'taxable', label: 'Regular Brokerage', desc: 'Standard account — taxes apply to gains' },
  { value: 'roth', label: 'Roth IRA', desc: 'Tax-free growth, funded with after-tax money' },
  { value: 'traditional_ira', label: 'Traditional IRA', desc: 'Tax-deferred growth, pre-tax contributions' },
  { value: '401k', label: '401(k)', desc: 'Employer-sponsored retirement plan' },
]

type Step = 'goal' | 'horizon' | 'risk' | 'account' | 'contributions' | 'done'

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('goal')
  const [form, setForm] = useState({
    name: '',
    goal: '',
    horizon_years: 0,
    risk_comfort: '',
    withdrawal_needed: false,
    withdrawal_pct: 20,
    monthly_contribution: 0,
    account_type: '',
  })
  const [loading, setLoading] = useState(false)

  const STEPS: Step[] = ['goal', 'horizon', 'risk', 'account', 'contributions', 'done']
  const stepIdx = STEPS.indexOf(step)
  const progress = ((stepIdx) / (STEPS.length - 1)) * 100

  const next = () => setStep(STEPS[stepIdx + 1])
  const back = () => setStep(STEPS[stepIdx - 1])

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const res = await fetch('http://localhost:8000/api/onboarding/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        const data = await res.json()
        localStorage.setItem('investwise_profile', JSON.stringify(data))
        router.push('/dashboard')
      }
    } catch {
      router.push('/dashboard?demo=balanced_retirement')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-slate-500">
          <span>Getting to know you</span>
          <span>{stepIdx + 1} of {STEPS.length - 1}</span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step: Name + Goal */}
      {step === 'goal' && (
        <div className="card space-y-6">
          <h2 className="text-2xl font-bold text-slate-800">What are you saving for?</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Your name</label>
            <input
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              placeholder="e.g. Alex"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {GOALS.map((g) => (
              <button
                key={g.value}
                onClick={() => setForm({ ...form, goal: g.value })}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  form.goal === g.value
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-2xl mb-1">{g.icon}</div>
                <div className="font-semibold text-slate-800 text-sm">{g.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{g.desc}</div>
              </button>
            ))}
          </div>
          <button
            className="btn-primary w-full"
            disabled={!form.goal || !form.name}
            onClick={next}
          >
            Continue
          </button>
        </div>
      )}

      {/* Step: Time Horizon */}
      {step === 'horizon' && (
        <div className="card space-y-6">
          <h2 className="text-2xl font-bold text-slate-800">When might you need this money?</h2>
          <p className="text-slate-500">Longer timelines allow for more growth and recovery from market dips.</p>
          <div className="grid grid-cols-2 gap-3">
            {HORIZONS.map((h) => (
              <button
                key={h.value}
                onClick={() => setForm({ ...form, horizon_years: h.value })}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  form.horizon_years === h.value
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-slate-800">{h.label}</div>
                <div className="text-xs text-emerald-600 font-medium mt-0.5">{h.sub}</div>
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Do you need to withdraw any money within the next 12 months?
            </label>
            <div className="flex gap-3">
              {['Yes, up to 20%', 'No, not soon'].map((opt, i) => (
                <button
                  key={opt}
                  onClick={() => setForm({ ...form, withdrawal_needed: i === 0 })}
                  className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                    form.withdrawal_needed === (i === 0)
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={back}>Back</button>
            <button className="btn-primary flex-1" disabled={!form.horizon_years} onClick={next}>Continue</button>
          </div>
        </div>
      )}

      {/* Step: Risk */}
      {step === 'risk' && (
        <div className="card space-y-6">
          <h2 className="text-2xl font-bold text-slate-800">How do you feel about market swings?</h2>
          <p className="text-slate-500">There are no wrong answers — this helps us recommend the right mix for you.</p>
          <div className="space-y-3">
            {RISK_OPTIONS.map((r) => (
              <button
                key={r.value}
                onClick={() => setForm({ ...form, risk_comfort: r.value })}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  form.risk_comfort === r.value
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{r.icon}</span>
                  <div>
                    <div className="font-semibold text-slate-800">{r.label}</div>
                    <div className="text-sm text-slate-500 mt-0.5">{r.desc}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={back}>Back</button>
            <button className="btn-primary flex-1" disabled={!form.risk_comfort} onClick={next}>Continue</button>
          </div>
        </div>
      )}

      {/* Step: Account type */}
      {step === 'account' && (
        <div className="card space-y-6">
          <h2 className="text-2xl font-bold text-slate-800">What type of account is this?</h2>
          <p className="text-slate-500">This affects tax recommendations — taxable accounts require more care when rebalancing.</p>
          <div className="grid grid-cols-2 gap-3">
            {ACCOUNT_TYPES.map((a) => (
              <button
                key={a.value}
                onClick={() => setForm({ ...form, account_type: a.value })}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  form.account_type === a.value
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-slate-800 text-sm">{a.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{a.desc}</div>
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={back}>Back</button>
            <button className="btn-primary flex-1" disabled={!form.account_type} onClick={next}>Continue</button>
          </div>
        </div>
      )}

      {/* Step: Contributions */}
      {step === 'contributions' && (
        <div className="card space-y-6">
          <h2 className="text-2xl font-bold text-slate-800">Are you adding money regularly?</h2>
          <p className="text-slate-500">Regular contributions let us rebalance without selling — which saves on taxes.</p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Monthly contribution (optional)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
              <input
                type="number"
                className="w-full border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                placeholder="0"
                value={form.monthly_contribution || ''}
                onChange={(e) => setForm({ ...form, monthly_contribution: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4 text-sm text-emerald-800">
            <strong>Good to know:</strong> Even small regular contributions can be directed toward underweight assets,
            gradually rebalancing your portfolio without triggering a taxable event.
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={back}>Back</button>
            <button
              className="btn-primary flex-1"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Setting up your profile...' : 'See My Portfolio Plan'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
