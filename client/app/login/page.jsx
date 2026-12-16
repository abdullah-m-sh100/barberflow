import { Suspense } from 'react';
import LoginView from '@/components/LoginView';

export const metadata = { title: 'Sign in — BarberFlow' };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
