import Link from 'next/link';
import { Book, PlusCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background font-sans antialiased">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Book className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">RoadBlogger</span>
          </Link>
          <div className="flex-1" />
           <Button asChild>
              <Link href="/entry/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Entry
              </Link>
            </Button>
        </div>
      </header>
      <main className="container py-8">{children}</main>
    </div>
  );
}
