import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Send } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { UserAvatar } from "@/components/UserAvatar";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { fetchProfileMap } from "@/lib/data";
import { timeAgo } from "@/lib/time";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/messages")({
  validateSearch: z.object({ c: z.string().optional() }),
  head: () => ({
    meta: [
      { title: `Messages — ${BRAND.name}` },
      { name: "description", content: "Your private conversations." },
      { property: "og:title", content: `Messages — ${BRAND.name}` },
      { property: "og:description", content: "Your private conversations." },
    ],
  }),
  component: Messages,
});

function Messages() {
  const { user } = useAuth();
  const { c } = Route.useSearch();
  const navigate = useNavigate();
  const { data: convos } = useQuery({
    queryKey: ["conversations", user?.id],
    queryFn: async () => {
      const { data: mine } = await supabase.from("conversation_members").select("conversation_id").eq("user_id", user!.id);
      const ids = (mine ?? []).map((m) => m.conversation_id);
      if (!ids.length) return [];
      const [{ data: members }, { data: convs }] = await Promise.all([
        supabase.from("conversation_members").select("conversation_id, user_id").in("conversation_id", ids).neq("user_id", user!.id),
        supabase.from("conversations").select("*").in("id", ids).order("last_message_at", { ascending: false }),
      ]);
      const profiles = await fetchProfileMap((members ?? []).map((m) => m.user_id));
      return (convs ?? []).map((cv) => {
        const other = members?.find((m) => m.conversation_id === cv.id);
        return { ...cv, other: other ? profiles[other.user_id] : undefined };
      });
    },
  });

  const active = convos?.find((x) => x.id === c);

  return (
    <AppShell title="Messages">
      <div className="panel grid h-[75vh] overflow-hidden md:grid-cols-[280px_1fr]">
        <div className={cn("overflow-y-auto border-r border-border", c && "hidden md:block")}>
          {convos?.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">No conversations yet. Message someone from their profile.</p>
          ) : null}
          {convos?.map((cv) => (
            <button
              key={cv.id}
              onClick={() => navigate({ to: "/messages", search: { c: cv.id } })}
              className={cn("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-accent/40", cv.id === c && "bg-accent/60")}
            >
              <UserAvatar name={cv.other?.display_name} url={cv.other?.avatar_url} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{cv.other?.display_name ?? "Member"}</p>
                <p className="text-xs text-muted-foreground">{timeAgo(cv.last_message_at)}</p>
              </div>
            </button>
          ))}
        </div>
        {c ? (
          <Thread conversationId={c} other={active?.other} />
        ) : (
          <div className="hidden items-center justify-center md:flex">
            <EmptyState title="Select a conversation" />
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Thread({
  conversationId,
  other,
}: {
  conversationId: string;
  other?: { display_name: string; username: string; avatar_url: string | null };
}) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const key = ["dm", conversationId];
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () =>
      (await supabase.from("direct_messages").select("*").eq("conversation_id", conversationId).order("created_at").limit(300)).data ?? [],
  });

  useEffect(() => {
    const ch = supabase
      .channel(`dm-${conversationId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages", filter: `conversation_id=eq.${conversationId}` }, () =>
        qc.invalidateQueries({ queryKey: key }),
      )
      .subscribe();
    if (user)
      void supabase.from("conversation_members").update({ last_read_at: new Date().toISOString() }).eq("conversation_id", conversationId).eq("user_id", user.id);
    return () => {
      void supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => endRef.current?.scrollIntoView(), [data?.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !body.trim()) return;
    const text = body.trim().slice(0, 4000);
    setBody("");
    await supabase.from("direct_messages").insert({ conversation_id: conversationId, sender_id: user.id, body: text });
    await supabase.from("conversations").update({ last_message_at: new Date().toISOString() }).eq("id", conversationId);
    qc.invalidateQueries({ queryKey: key });
  };

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Link to="/messages" search={{}} className="text-sm text-muted-foreground md:hidden">
          ←
        </Link>
        {other ? (
          <Link to="/u/$username" params={{ username: other.username }} className="font-semibold hover:underline">
            {other.display_name}
          </Link>
        ) : null}
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {data?.map((m) => {
          const mine = m.sender_id === user?.id;
          return (
            <div key={m.id} className={cn("flex", mine && "justify-end")}>
              <div className={cn("max-w-[75%] rounded-2xl px-3.5 py-2 text-sm", mine ? "bg-primary text-primary-foreground" : "bg-secondary")}>
                {m.body}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
        <Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message…" />
        <Button type="submit" size="icon" aria-label="Send">
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
