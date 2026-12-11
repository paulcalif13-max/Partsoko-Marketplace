'use client';

import { useEffect, useState } from 'react';

export default function FooterPortalLinks() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      setIsAdmin(user?.role === 'ADMIN');
    } catch {
      setIsAdmin(false);
    }
  }, []);

  if (!isAdmin) return null;

  return (
    <>
      <h3 className="text-base font-bold mb-5 text-white border-l-2 border-calreeGreen pl-3">Admin Portals</h3>
      <ul className="space-y-2 text-xs text-gray-400 mb-6">
        <li><a href="/dashboard/seller" className="hover:text-white transition flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-calreeGreen mr-2"></span>Seller & Vendor Portal</a></li>
        <li><a href="/dashboard/mechanic" className="hover:text-white transition flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2"></span>Mechanic Workshop Portal</a></li>
        <li><a href="/dashboard/valuer" className="hover:text-white transition flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-2"></span>Valuer Inspection Portal</a></li>
        <li><a href="/dashboard/admin" className="hover:text-white transition flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2"></span>Admin Command Center</a></li>
      </ul>
    </>
  );
}
