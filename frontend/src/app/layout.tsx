import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'InvestWise — Your Calm Portfolio Coach',
  description: 'Beginner-friendly portfolio health, scenario planning, and rebalancing guidance',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50">
        <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">IW</span>
            </div>
            <span className="text-slate-800 font-bold text-lg">InvestWise</span>
            <span className="text-slate-400 text-sm ml-1">Portfolio Coach</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <a href="/" className="hover:text-slate-800 transition-colors">Home</a>
            <a href="/onboarding" className="hover:text-slate-800 transition-colors">Get Started</a>
            <a href="/dashboard" className="hover:text-slate-800 transition-colors">Dashboard</a>
            <a href="/audit" className="hover:text-slate-800 transition-colors">Audit</a>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 py-8">
          {children}
        </main>
        <footer className="text-center text-xs text-slate-400 py-8">
          InvestWise is educational guidance only — not personalized financial advice.
        </footer>
      </body>
    </html>
  )
}
