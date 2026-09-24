import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { BRAND } from "@/lib/brand";

/** Uses the full app shell for members, a light public header for visitors. */
export function Shell({ children, title }: { children: ReactNode; title?: string }) {
  const { user, loading } = useAuth();
  if (user) return <AppShell title={title}>{children}</AppShell>;
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">{loading ? null : children}</main>
    </div>
  );
}

export function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link to="/" className="font-display text-lg font-bold tracking-tight">
          {BRAND.name}
        </Link>
        <nav className="hidden gap-5 text-sm text-muted-foreground sm:flex">
          <Link to="/explore" className="hover:text-foreground">
            Explore topics
          </Link>
        </nav>
        <div className="ml-auto flex gap-2">
          {user ? (
            <Button asChild size="sm">
              <Link to="/feed">Open app</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Join
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
