import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-midnight text-star font-sans">
      <nav className="bg-grape border-b border-royal px-6 py-4 flex items-center gap-6">
        <span className="font-pixel text-butter text-sm">STANILLION ADMIN</span>
        <div className="flex gap-6 ml-auto">
          <Link href="/admin" className="text-sm text-lavender hover:text-butter transition-colors">Calendar</Link>
          <Link href="/admin/prompt-bank" className="text-sm text-lavender hover:text-butter transition-colors">Prompt Bank</Link>
          <Link href="/admin/suggestions" className="text-sm text-lavender hover:text-butter transition-colors">Player Suggestions</Link>
          <Link href="/admin/stats" className="text-sm text-lavender hover:text-butter transition-colors">Stats</Link>
          <Link href="/" className="text-sm text-lavender/50 hover:text-lavender transition-colors">← Site</Link>
          <form action="/api/admin-logout" method="post">
            <button type="submit" className="text-sm text-lavender/50 hover:text-lavender transition-colors">Log out</button>
          </form>
        </div>
      </nav>
      <main className="admin-plain max-w-6xl mx-auto px-6 py-10 text-base">
        {children}
      </main>
    </div>
  );
}
