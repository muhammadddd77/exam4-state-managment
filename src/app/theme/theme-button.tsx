'use client';

import { Moon, Sun } from 'lucide-react';

export function ThemeButton() {
  function changeTheme() {
    const html = document.documentElement;
    let theme = 'dark';
    if (html.dataset.theme === 'dark') theme = 'light';

    html.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }

  return (
    <button onClick={changeTheme} className="h-9 cursor-pointer rounded-lg px-3 text-sm hover:bg-active">
      <span className="flex items-center gap-2 dark:hidden">
        <Moon size={16} />
        Тёмная тема
      </span>
      <span className="hidden items-center gap-2 dark:flex">
        <Sun size={16} />
        Светлая тема
      </span>
    </button>
  );
}
