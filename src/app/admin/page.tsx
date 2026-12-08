import React from 'react';
import { Sparkles, ShieldCheck, Mail, UserCheck } from 'lucide-react';
import { requireServerSession } from '@/features/auth/lib/server-session';

export default async function AdminDashboardPage() {
  const { session } = await requireServerSession();

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-slate-800 p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/40 text-cyan-400 text-xs font-mono mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Authenticated Dashboard</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1">
          Welcome, {session.name || session.email}!
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Your session is verified on the server. Start building your application features under{' '}
          <code className="text-cyan-400">src/features/</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center gap-2.5 text-cyan-400 mb-2">
            <Mail className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Email</span>
          </div>
          <p className="text-sm font-medium text-white truncate">{session.email}</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center gap-2.5 text-cyan-400 mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Role</span>
          </div>
          <p className="text-sm font-medium text-white">{session.role}</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center gap-2.5 text-cyan-400 mb-2">
            <UserCheck className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Status</span>
          </div>
          <p className="text-sm font-medium text-emerald-400">
            {session.emailVerified ? 'Verified' : 'Pending Verification'}
          </p>
        </div>
      </div>
    </div>
  );
}
