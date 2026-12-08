import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthCardWrapper } from '@/features/auth/components/server/AuthCardWrapper';
import { VerifyOtpForm } from '@/features/auth/components/client/VerifyOtpForm';
import { getServerSession } from '@/features/auth/lib/server-session';

export const metadata: Metadata = {
  title: 'Verify Email | Portfolio Admin',
  description: 'Enter the 6-digit verification code sent to your email address',
};

export default async function VerifyEmailPage() {
  const current = await getServerSession();
  if (!current) {
    redirect('/login');
  }

  return (
    <AuthCardWrapper
      title="Verify your email"
      subtitle="Enter the 6-digit code sent to your inbox to unlock your workspace"
    >
      <VerifyOtpForm email={current.session.email} />
    </AuthCardWrapper>
  );
}
