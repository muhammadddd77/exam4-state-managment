import type { Metadata } from 'next';
import { Geologica } from 'next/font/google';
import { Suspense } from 'react';
import { ThemeScript } from './theme/theme-script';
import { Menu } from './ui/menu';
import './globals.css';

const font = Geologica({ variable: '--font-geologica', subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = { title: 'Задачник' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${font.variable} antialiased`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <Suspense>
          <Menu>{children}</Menu>
        </Suspense>
      </body>
    </html>
  );
}
