'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePos } from '@/lib/PosContext';
import { getDefaultRouteForRole } from '@/lib/rbac';
import { LoginScreen } from '@/components/LoginScreen';

export default function LoginPage() {
  const router = useRouter();
  const { mounted, user } = usePos();

  useEffect(() => {
    if (mounted && user) {
      router.replace(getDefaultRouteForRole(user.role));
    }
  }, [mounted, user, router]);

  if (!mounted || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading...
        </p>
      </div>
    );
  }

  return <LoginScreen />;
}
