'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, Files } from 'lucide-react';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { Toaster } from '@/components/ui/toaster';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const getPageTitle = () => {
    if (pathname === '/') return 'Contract Analyzer';
    if (pathname === '/templates') return 'Contract Templates';
    return 'ContractWise';
  }

  return (
    <SidebarProvider>
      <Sidebar className="no-print">
        <SidebarHeader>
          <div className="flex items-center gap-3 p-2">
            <Logo />
            <span className="text-xl font-semibold text-sidebar-foreground">ContractWise</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === '/'}
                tooltip={{ children: 'Analyze Contract' }}
              >
                <Link href="/">
                  <FileText />
                  <span>Analyze Contract</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === '/templates'}
                tooltip={{ children: 'Templates' }}
              >
                <Link href="/templates">
                  <Files />
                  <span>Templates</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6 sticky top-0 z-30 no-print">
            <SidebarTrigger className="md:hidden"/>
            <div className="flex-1">
                <h1 className="text-lg font-semibold">
                    {getPageTitle()}
                </h1>
            </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
        <Toaster />
      </SidebarInset>
    </SidebarProvider>
  );
}
