'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clearSession, getStoredUser } from '@/lib/auth';
import type { AdminUser } from '@/types';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/verifications', label: 'Üyelik İncelemeleri', icon: '🪪' },
  { href: '/job-titles', label: 'Ünvan Listesi', icon: '📋' },
  { href: '/reports', label: 'Şikayetler', icon: '🚩' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getStoredUser<AdminUser>();

  function handleLogout() {
    clearSession();
    router.push('/login');
  }

  return (
    <aside className="flex h-screen w-64 flex-col justify-between bg-navy text-white">
      <div>
        <div className="border-b border-white/10 px-6 py-6">
          <div className="text-lg font-bold text-turquoise">FarmaSöz</div>
          <div className="text-xs text-white/50">Admin Panel</div>
        </div>
        <nav className="mt-4 flex flex-col gap-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active
                    ? 'bg-turquoise/15 font-medium text-turquoise'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="border-t border-white/10 px-6 py-4">
        <div className="mb-2 text-xs text-white/50">{user?.email}</div>
        <button
          onClick={handleLogout}
          className="w-full rounded-lg border border-white/20 py-2 text-sm text-white/80 hover:bg-white/5"
        >
          Çıkış Yap
        </button>
      </div>
    </aside>
  );
}
