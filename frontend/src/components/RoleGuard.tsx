'use client';

import { ReactNode, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export type AppRole = 'ADMIN' | 'SELLER' | 'BUYER' | 'MECHANIC' | 'VALUER';

interface RoleGuardProps {
  allowedRoles: AppRole[];
  children: ReactNode;
}

export function portalPathForRole(role: string): string {
  switch (role) {
    case 'ADMIN':
      return '/dashboard/admin';
    case 'SELLER':
      return '/dashboard/seller';
    case 'MECHANIC':
      return '/dashboard/mechanic';
    case 'VALUER':
      return '/dashboard/valuer';
    case 'BUYER':
    default:
      return '/dashboard/purchases';
  }
}

export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }

      const user = JSON.parse(storedUser) as { role?: string };
      const role = user.role || 'BUYER';

      // ADMIN is the platform super-admin and may inspect every portal.
      if (role !== 'ADMIN' && !allowedRoles.includes(role as AppRole)) {
        router.replace(portalPathForRole(role));
        return;
      }

      setIsAuthorized(true);
    } catch {
      localStorage.removeItem('user');
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [allowedRoles, pathname, router]);

  if (!isAuthorized) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-surface px-6">
        <div className="rounded-2xl bg-white px-6 py-5 text-center shadow-soft border border-gray-100">
          <p className="text-sm font-bold text-brandDark">Checking portal access…</p>
          <p className="mt-1 text-xs text-gray-500">Please wait while we verify your account.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
