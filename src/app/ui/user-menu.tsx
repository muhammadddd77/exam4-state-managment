'use client';

import { LogOut, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { logout, type User } from '@/app/auth/api/auth';
import { ThemeButton } from '@/app/theme/theme-button';
import { Avatar } from './avatar';

type Props = { user: User; setUser: (user: null) => void };

export function UserMenu({ user, setUser }: Props) {
  const router = useRouter();

  async function exit() {
    await logout();
    setUser(null);
    router.push('/auth/login');
  }

  return (
    <div className="ml-auto flex items-center gap-2">
      <ThemeButton />

      <button popoverTarget="user-menu" aria-label="Профиль" className="cursor-pointer rounded-full">
        <Avatar user={user} className="size-8 text-sm" />
      </button>

      <div id="user-menu" popover="auto" className="menu top-12 right-3 left-auto">
        <div className="px-2.5 py-2">
          <p className="truncate font-semibold">{user.display_name}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
        <Link href="/auth/profile" className="item">
          <UserRound size={16} />
          Настройки профиля
        </Link>
        <button onClick={exit} className="item text-danger">
          <LogOut size={16} />
          Выйти
        </button>
      </div>
    </div>
  );
}
