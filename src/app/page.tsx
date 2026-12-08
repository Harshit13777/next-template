import Link from 'next/link';
import {
  Sparkles,
  Zap,
  ArrowRight,
  ShieldCheck,
  Layers,
  MailCheck,
  Database,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      <section className="relative pt-20 pb-16 px-4 sm:px-6 max-w-6xl mx-auto text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-cyan-800/50 text-cyan-400 text-xs font-mono mb-8 shadow-sm">
          <Zap className="w-3.5 h-3.5" />
          <span>Next.js 16 + Prisma + MongoDB Starter</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-3xl mb-6 bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
          Full-Stack SaaS Template Ready to Ship
        </h1>

        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed">
          Feature-driven 6-layer architecture with complete authentication, 6-digit Email OTP,
          Google Sign-In, Forgot/Reset Password, 4-layer middleware, and Zod env validation.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <Link
            href="/signup"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold transition-colors"
          >
            Sign In
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full text-left">
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <ShieldCheck className="w-6 h-6 text-cyan-400 mb-3" />
            <h3 className="font-semibold text-sm text-white mb-1">Complete Auth</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Email/password, 6-digit OTP verification, Google OAuth, and 15-min JWT password reset.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <Layers className="w-6 h-6 text-cyan-400 mb-3" />
            <h3 className="font-semibold text-sm text-white mb-1">6-Layer Features</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Controllers, Services, Models, Schemas, Client/Server Components, and Types.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <MailCheck className="w-6 h-6 text-cyan-400 mb-3" />
            <h3 className="font-semibold text-sm text-white mb-1">Pluggable Email</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Separated HTML templates with Console, Google Apps Script, and SMTP providers.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <Database className="w-6 h-6 text-cyan-400 mb-3" />
            <h3 className="font-semibold text-sm text-white mb-1">Prisma + MongoDB</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Type-safe database access, Zod env validation, and composable 4-layer middleware.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
