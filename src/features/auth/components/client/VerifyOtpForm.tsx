'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ShieldCheck,
  Loader2,
  AlertCircle,
  RefreshCw,
  LogOut,
  Mail,
} from 'lucide-react';
import { VerifyOtpSchema, VerifyOtpInput } from '../../schemas/auth.schema';
import {
  verifyOtpAction,
  resendOtpAction,
  logoutAction,
} from '../../actions/auth.actions';
import { runAction } from '@/lib/actions/action-client';

interface VerifyOtpFormProps {
  email: string;
}

export function VerifyOtpForm({ email }: VerifyOtpFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VerifyOtpInput>({
    resolver: zodResolver(VerifyOtpSchema),
    defaultValues: { otp: '' },
  });

  const onSubmit = async (data: VerifyOtpInput) => {
    setServerError(null);
    const res = await runAction(verifyOtpAction, data, {
      successMessage: 'Email verified! Welcome to Creator Studio.',
    });

    if (!res.ok) {
      setServerError(res.error.message);
      return;
    }

    if (res.data.isSuperAdmin) {
      router.push('/super-admin');
    } else {
      router.push('/admin');
    }
    router.refresh();
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setServerError(null);
    const res = await runAction(resendOtpAction, undefined, {
      successMessage: 'A new 6-digit verification code has been sent.',
    });
    setResending(false);
    if (res.ok) {
      setCooldown(60);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    const res = await runAction(logoutAction, undefined, {
      successMessage: 'Signed out',
    });
    setLoggingOut(false);
    if (res.ok) {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5 text-xs text-slate-300">
        <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
        <span className="truncate">
          Code sent to <strong className="text-white">{email}</strong>
        </span>
      </div>

      {serverError && (
        <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{serverError}</div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            6-Digit Verification Code
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            {...register('otp')}
            placeholder="123456"
            className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-center text-lg font-mono tracking-[0.4em] text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
          />
          {errors.otp && (
            <p className="mt-1 text-[11px] text-red-400">{errors.otp.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ShieldCheck className="w-4 h-4" />
          )}
          <span>{isSubmitting ? 'Verifying...' : 'Verify Email'}</span>
        </button>
      </form>

      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
          className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
          <span>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="text-xs text-slate-400 hover:text-red-400 font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          {loggingOut ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogOut className="w-3.5 h-3.5" />
          )}
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
