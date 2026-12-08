import { Metadata } from 'next';
import { AuthCardWrapper } from '@/features/auth/components/server/AuthCardWrapper';
import { LoginForm } from '@/features/auth/components/client/LoginForm';

export const metadata: Metadata = {
  title: 'Sign In | Portfolio Admin',
  description: 'Sign in to manage your portfolio and AI copilot settings',
};

export default function LoginPage() {
  return (
    <AuthCardWrapper
      title="Welcome back"
      subtitle="Sign in to your portfolio dashboard and AI copilot"
    >
      <LoginForm />
    </AuthCardWrapper>
  );
}
