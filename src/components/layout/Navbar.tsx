'use client';

import Link from 'next/link';
import { Code2 } from 'lucide-react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

export function Navbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 h-20 backdrop-blur-xl bg-white/80 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800/80">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-accent group-hover:border-accent/50 group-hover:scale-105 transition-all">
            <Code2 className="w-5 h-5" />
          </div>
          <span className="font-bold text-base text-zinc-900 dark:text-zinc-100 group-hover:text-accent transition-colors">
            SaaS Template
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="text-xs sm:text-sm font-semibold bg-accent text-white px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}
