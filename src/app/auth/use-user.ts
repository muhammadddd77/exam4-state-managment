import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getMe, type User } from './api/auth';

export function useUser() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    getMe()
      .then((data) => setUser(data))
      .catch(() => router.replace('/auth/login'));
  }, [router]);

  return { user, setUser };
}
