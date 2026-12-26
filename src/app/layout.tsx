import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Press_Start_2P, VT323, Bitcount_Grid_Double } from 'next/font/google';
import './globals.css';
import PixelBackground from '@/components/PixelBackground';
import CursorGlow from '@/components/CursorGlow';
import BackgroundMusic from '@/components/BackgroundMusic';
import { moveDomainScript } from '@/lib/move-domain';

// Only does something once NEXT_PUBLIC_NEW_SITE is set (see src/lib/move-domain.ts).
const moveScript = moveDomainScript(process.env.NEXT_PUBLIC_NEW_SITE);

const pressStart = Press_Start_2P({
  weight: '400',
  variable: '--font-press-start',
  subsets: ['latin'],
  display: 'swap',
});

// Body text font
const vt323 = VT323({
  weight: '400',
  variable: '--font-vt323',
  subsets: ['latin'],
  display: 'swap',
});

const bitcountGridDouble = Bitcount_Grid_Double({
  variable: '--font-bitcount',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Stanillion: K-pop daily trivia',
  description: 'Daily K-pop and BTS trivia. 5 prompts, 40 seconds each. How rare is your knowledge?',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${pressStart.variable} ${vt323.variable} ${bitcountGridDouble.variable} h-full`}
    >
      <body className="min-h-full bg-midnight text-star antialiased" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
        {/* First, so it runs before anything creates a new player ID */}
        {moveScript && <script dangerouslySetInnerHTML={{ __html: moveScript }} />}
        <PixelBackground />
        {/* CursorGlow reads the page address, which Next.js only knows in the browser: Suspense lets the rest prerender */}
        <Suspense fallback={null}>
          <CursorGlow />
        </Suspense>
        <BackgroundMusic />
        <div className="relative min-h-full" style={{ zIndex: 1 }}>
          {children}
        </div>
      </body>
    </html>
  );
}
