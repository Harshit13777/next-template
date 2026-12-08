import React from 'react';
import { requireServerSession } from '@/features/auth/lib/server-session';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerSession();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">{children}</div>
    </div>
  );
}
