import React from 'react';
import { AppSidebar } from '@/components/dashboard-components/AppSidebar';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/dashboard-sidebar';

/** Cadre commun des pages de l'espace artiste : menu, barre de titre et contenu. */
export function DashboardPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center border-b border-border bg-card px-6">
            <SidebarTrigger className="mr-4" />
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          </header>
          <main className="flex min-h-screen flex-1 flex-col gap-4 bg-background p-4 sm:gap-6 sm:p-6">{children}</main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
