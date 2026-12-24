'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';
import { usePos } from '@/lib/PosContext';
import { getDefaultRouteForRole } from '@/lib/rbac';
import { LoginScreen } from '@/components/LoginScreen';

export default function HomePage() {
  const router = useRouter();
  const { mounted, user } = usePos();

  useEffect(() => {
    if (mounted && user) {
      router.replace(getDefaultRouteForRole(user.role));
    }
  }, [mounted, user, router]);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Loading LuxeMart POS...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
        Redirecting to workspace...
      </p>
    </div>
  );
}
