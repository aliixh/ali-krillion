import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-midnight text-star">
      <nav className="bg-grape border-b border-royal px-4 py-3 flex items-center gap-6">
        <span className="font-pixel text-butter text-xs">STANILLION ADMIN</span>
        <div className="flex gap-4 ml-auto">
          <Link href="/admin" className="font-pixel text-[9px] text-lavender hover:text-butter transition-colors">CALENDAR</Link>
          <Link href="/admin/prompt-bank" className="font-pixel text-[9px] text-lavender hover:text-butter transition-colors">PROMPT BANK</Link>
          <Link href="/admin/stats" className="font-pixel text-[9px] text-lavender hover:text-butter transition-colors">STATS</Link>
          <Link href="/" className="font-pixel text-[9px] text-lavender/50 hover:text-lavender transition-colors">← SITE</Link>
        </div>
      </nav>
      <main className="max-w-5xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
