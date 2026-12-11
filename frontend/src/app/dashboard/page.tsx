'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { portalPathForRole } from '../../components/RoleGuard';

export default function Dashboard() {
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        router.replace('/login?next=/dashboard');
        return;
      }

      const user = JSON.parse(storedUser) as { role?: string };
      router.replace(portalPathForRole(user.role || 'BUYER'));
    } catch {
      localStorage.removeItem('user');
      router.replace('/login?next=/dashboard');
    }
  }, [router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-surface px-6">
      <div className="rounded-2xl bg-white px-6 py-5 text-center shadow-soft border border-gray-100">
        <p className="text-sm font-bold text-brandDark">Opening your portal…</p>
        <p className="mt-1 text-xs text-gray-500">Your account role determines the workspace you can access.</p>
      </div>
    </div>
  );
}
