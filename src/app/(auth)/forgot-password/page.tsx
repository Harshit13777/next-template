import { Metadata } from 'next';
import { AuthCardWrapper } from '@/features/auth/components/server/AuthCardWrapper';
import { ForgotPasswordForm } from '@/features/auth/components/client/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Forgot Password',
  description: 'Request a password reset link for your account.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthCardWrapper
      title="Forgot your password?"
      subtitle="Enter your email address and we'll send you a link to reset your password."
    >
      <ForgotPasswordForm />
    </AuthCardWrapper>
  );
}
