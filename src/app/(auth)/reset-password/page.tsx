import { Metadata } from 'next';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { AuthCardWrapper } from '@/features/auth/components/server/AuthCardWrapper';
import { ResetPasswordForm } from '@/features/auth/components/client/ResetPasswordForm';
import { AuthService } from '@/features/auth/services/auth.service';

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Set a new password for your account.',
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;
  const authService = new AuthService();
  const isValid = token ? await authService.validateResetToken(token) : false;

  if (!token || !isValid) {
    return (
      <AuthCardWrapper
        title="Invalid or Expired Reset Link"
        subtitle="This password reset link is no longer valid."
      >
        <div className="space-y-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
            <AlertCircle className="h-6 w-6" />
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Password reset links expire after 15 minutes and can only be used once.
            Please request a new link to reset your password.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/forgot-password"
              className="w-full inline-flex items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Request new reset link
            </Link>
            <Link
              href="/login"
              className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthCardWrapper>
    );
  }

  return (
    <AuthCardWrapper
      title="Set a new password"
      subtitle="Choose a strong password for your account."
    >
      <ResetPasswordForm token={token} />
    </AuthCardWrapper>
  );
}
