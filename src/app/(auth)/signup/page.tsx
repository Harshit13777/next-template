import { Metadata } from 'next';
import { AuthCardWrapper } from '@/features/auth/components/server/AuthCardWrapper';
import { SignupForm } from '@/features/auth/components/client/SignupForm';

export const metadata: Metadata = {
  title: 'Create Account | Portfolio Admin',
  description: 'Create your portfolio account and setup your custom AI assistant',
};

export default function SignupPage() {
  return (
    <AuthCardWrapper
      title="Create an account"
      subtitle="Start building your portfolio and personal AI copilot"
    >
      <SignupForm />
    </AuthCardWrapper>
  );
}
