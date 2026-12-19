import type { Metadata } from 'next';
import { Press_Start_2P, Pixelify_Sans, Bitcount_Grid_Double } from 'next/font/google';
import './globals.css';
import PixelBackground from '@/components/PixelBackground';
import CursorGlow from '@/components/CursorGlow';
import BackgroundMusic from '@/components/BackgroundMusic';

const pressStart = Press_Start_2P({
  weight: '400',
  variable: '--font-press-start',
  subsets: ['latin'],
  display: 'swap',
});

const pixelifySans = Pixelify_Sans({
  variable: '--font-pixelify',
  subsets: ['latin'],
  display: 'swap',
});

const bitcountGridDouble = Bitcount_Grid_Double({
  variable: '--font-bitcount',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Stanillion — K-pop daily trivia',
  description: 'Daily K-pop and BTS trivia. 5 prompts, 25 seconds each. How rare is your knowledge?',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${pressStart.variable} ${pixelifySans.variable} ${bitcountGridDouble.variable} h-full`}
    >
      <body className="min-h-full bg-midnight text-star antialiased" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
        <PixelBackground />
        <CursorGlow />
        <BackgroundMusic />
        <div className="relative min-h-full" style={{ zIndex: 1 }}>
          {children}
        </div>
      </body>
    </html>
  );
}
