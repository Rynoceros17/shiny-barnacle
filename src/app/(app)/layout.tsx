import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Rocket, UserCircle } from 'lucide-react';
import { MainNav } from '@/components/main-nav';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2 p-2">
              <Rocket className="h-7 w-7 text-primary" />
              <h1 className="text-xl font-bold font-headline truncate">TestFlight Center</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <MainNav />
          </SidebarContent>
          <SidebarFooter>
            <div className="flex items-center gap-3 p-4 border-t">
              <UserCircle className="h-8 w-8 text-muted-foreground" />
              <div className="flex flex-col truncate">
                <span className="text-sm font-medium truncate">Guest User</span>
                <span className="text-xs text-muted-foreground truncate">guest@example.com</span>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="p-4 sm:p-6 flex items-center justify-between border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
             <SidebarTrigger className="md:hidden" />
             <div className="flex-1" />
             <div>
                <Button asChild>
                    <Link href="/ab-testing">Create New Test</Link>
                </Button>
             </div>
          </header>
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </SidebarInset>
    </SidebarProvider>
  );
}
