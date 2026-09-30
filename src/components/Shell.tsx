import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Compass, House, Search, UserRound } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { BRAND } from "@/lib/brand";

/** Uses the full app shell for members, a light public header for visitors. */
export function Shell({ children, title }: { children: ReactNode; title?: string }) {
  const { user, loading } = useAuth();
  if (user) return <AppShell title={title}>{children}</AppShell>;
  return (
    <div className="min-h-screen bg-background pb-16 sm:pb-0">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-4 py-7 sm:py-10">{loading ? null : children}</main>
    </div>
  );
}

export function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3.5">
        <Link to="/" className="truncate font-display text-base font-bold uppercase sm:text-lg">
          {BRAND.name}
        </Link>
        <nav className="hidden gap-6 text-sm text-muted-foreground md:flex">
          <Link to="/explore" className="hover:text-foreground">
            Explore topics
          </Link>
        </nav>
        <div className="flex shrink-0 gap-2">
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
      <nav className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t border-border bg-background/95 px-3 backdrop-blur-xl sm:hidden">
        {[{ to: "/", label: "Home", icon: House }, { to: "/explore", label: "Explore", icon: Compass }, { to: "/auth", label: "Search", icon: Search }, { to: "/auth", label: "Profile", icon: UserRound }].map((item) => (
          <Link key={item.label} to={item.to} className="flex flex-col items-center justify-center gap-1 text-[10px] text-muted-foreground hover:text-foreground">
            <item.icon className="size-5" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
