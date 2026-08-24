import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Compass,
  Flame,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Settings,
  Shield,
  Bookmark,
  Sparkles,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/feed", label: "Feed", icon: Home },
  { to: "/explore", label: "Explore topics", icon: Compass },
  { to: "/trending", label: "Trending", icon: Flame },
  { to: "/discover", label: "Discover minds", icon: Sparkles },
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/search", label: "Search", icon: Search },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, isStaff } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: unread } = useUnreadCount();

  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
            )}
          >
            <item.icon className="size-4" />
            <span className="flex-1">{item.label}</span>
            {item.to === "/notifications" && unread ? (
              <Badge className="h-5 min-w-5 justify-center px-1.5">{unread}</Badge>
            ) : null}
          </Link>
        );
      })}
      {profile ? (
        <Link
          to="/u/$username"
          params={{ username: profile.username }}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === `/u/${profile.username}`
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
          )}
        >
          <User className="size-4" />
          My profile
        </Link>
      ) : null}
      <Link
        to="/settings"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-foreground"
      >
        <Settings className="size-4" />
        Settings
      </Link>
      {isStaff ? (
        <Link
          to="/admin"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-foreground"
        >
          <Shield className="size-4" />
          Admin
        </Link>
      ) : null}
    </nav>
  );
}

function useUnreadCount() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["unread-notifications", user?.id],
    enabled: !!user,
    refetchInterval: 30000,
    queryFn: async () => {
      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user!.id)
        .eq("read", false);
      return count ?? 0;
    },
  });
}

export function AppShell({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-7xl">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r border-border bg-sidebar px-4 py-6 lg:flex">
          <Link to="/" className="font-display text-lg font-bold tracking-tight">
            {BRAND.name}
          </Link>
          <NavLinks />
          <div className="mt-auto space-y-3">
            {profile ? (
              <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent/50 px-3 py-2">
                <UserAvatar name={profile.display_name} url={profile.avatar_url} className="size-8" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{profile.display_name}</p>
                  <p className="truncate text-xs text-muted-foreground">@{profile.username}</p>
                </div>
              </div>
            ) : null}
            <Button variant="ghost" size="sm" className="w-full justify-start" onClick={signOut}>
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur lg:px-8">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-sidebar px-4 py-6">
                <Link
                  to="/"
                  className="font-display text-lg font-bold"
                  onClick={() => setOpen(false)}
                >
                  {BRAND.name}
                </Link>
                <div className="mt-6">
                  <NavLinks onNavigate={() => setOpen(false)} />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-6 w-full justify-start"
                  onClick={signOut}
                >
                  <LogOut className="size-4" />
                  Sign out
                </Button>
              </SheetContent>
            </Sheet>
            <div className="min-w-0 flex-1">
              {title ? (
                <h1 className="truncate font-display text-lg font-semibold">{title}</h1>
              ) : null}
              {subtitle ? (
                <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
            <Button asChild variant="ghost" size="icon" aria-label="Search">
              <Link to="/search">
                <Search className="size-5" />
              </Link>
            </Button>
          </header>
          <div className="px-4 py-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
