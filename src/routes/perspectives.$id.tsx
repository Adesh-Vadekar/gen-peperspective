import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Flag, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Shell } from "@/components/Shell";
import { EmptyState } from "@/components/EmptyState";
import { UserAvatar } from "@/components/UserAvatar";
import { ReportDialog } from "@/components/ReportDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { fetchProfileMap } from "@/lib/data";
import { timeAgo } from "@/lib/time";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/perspectives/$id")({
  head: () => ({
    meta: [
      { title: `Perspective — ${BRAND.name}` },
      { name: "description", content: "Read this perspective and join the live discussion." },
      { property: "og:title", content: `Perspective — ${BRAND.name}` },
      { property: "og:description", content: "Read this perspective and join the live discussion." },
    ],
  }),
  component: PerspectivePage,
});

function PerspectivePage() {
  const { id } = Route.useParams();
  const { user, isStaff } = useAuth();
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const { data: p, isLoading } = useQuery({
    queryKey: ["perspective", id],
    queryFn: async () => {
      const { data } = await supabase.from("perspectives").select("*, topics(title, slug)").eq("id", id).maybeSingle();
      return data;
    },
  });

  const { data: chat } = useQuery({
    queryKey: ["perspective-chat", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("perspective_messages")
        .select("*")
        .eq("perspective_id", id)
        .order("created_at")
        .limit(300);
      const msgs = data ?? [];
      const profiles = await fetchProfileMap(msgs.map((m) => m.user_id));
      return { msgs, profiles };
    },
  });

  useEffect(() => {
    const ch = supabase
      .channel(`pm-${id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "perspective_messages", filter: `perspective_id=eq.${id}` },
        () => qc.invalidateQueries({ queryKey: ["perspective-chat", id] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(ch);
    };
  }, [id, qc]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat?.msgs.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !body.trim()) return;
    await supabase.from("perspective_participants").upsert(
      { perspective_id: id, user_id: user.id },
      { onConflict: "perspective_id,user_id", ignoreDuplicates: true },
    );
    const { error } = await supabase
      .from("perspective_messages")
      .insert({ perspective_id: id, user_id: user.id, body: body.trim().slice(0, 2000) });
    if (error) return toast.error("Message could not be sent.");
    setBody("");
  };

  const remove = async (mid: string) => {
    if (!user) return;
    await supabase
      .from("perspective_messages")
      .update({ deleted_at: new Date().toISOString(), deleted_by: user.id })
      .eq("id", mid);
    qc.invalidateQueries({ queryKey: ["perspective-chat", id] });
  };

  if (isLoading) return <Shell>{null}</Shell>;
  if (!p) return <Shell><EmptyState title="Perspective not found" /></Shell>;
  const topic = p.topics as { title: string; slug: string } | null;

  return (
    <Shell title={p.title}>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <article>
          {topic ? (
            <Link to="/topics/$slug" params={{ slug: topic.slug }} className="text-sm text-primary hover:underline">
              ← {topic.title}
            </Link>
          ) : null}
          <h1 className="mt-3 font-display text-3xl font-bold">{p.title}</h1>
          <p className="mt-2 text-muted-foreground">{p.description}</p>
          <div className="mt-6 whitespace-pre-line leading-relaxed">{p.content}</div>
          {p.sources.length > 0 ? (
            <div className="mt-8">
              <p className="eyebrow">Sources</p>
              <ul className="mt-2 space-y-1 text-sm">
                {p.sources.map((s) => (
                  <li key={s} className="break-all text-muted-foreground">
                    {s.startsWith("http") ? (
                      <a href={s} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                        {s}
                      </a>
                    ) : (
                      s
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </article>

        <aside className="panel flex h-[70vh] flex-col lg:sticky lg:top-20">
          <div className="border-b border-border px-4 py-3">
            <p className="font-display font-semibold">Live discussion</p>
            <p className="text-xs text-muted-foreground">Be respectful. Challenge ideas, not people.</p>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {chat?.msgs.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">No messages yet. Start the conversation.</p>
            ) : null}
            {chat?.msgs.map((m) => {
              const a = chat.profiles[m.user_id];
              return (
                <div key={m.id} className="group flex gap-3">
                  <UserAvatar name={a?.display_name} url={a?.avatar_url} className="size-7" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs">
                      <span className="font-semibold">{a?.display_name ?? "Member"}</span>{" "}
                      <span className="text-muted-foreground">{timeAgo(m.created_at)}</span>
                    </p>
                    <p className={m.deleted_at ? "text-sm italic text-muted-foreground" : "text-sm"}>
                      {m.deleted_at ? "Message removed" : m.body}
                    </p>
                  </div>
                  {!m.deleted_at && user ? (
                    <div className="flex opacity-0 group-hover:opacity-100">
                      {m.user_id === user.id || isStaff ? (
                        <button aria-label="Delete" onClick={() => remove(m.id)}>
                          <Trash2 className="size-3.5 text-muted-foreground" />
                        </button>
                      ) : (
                        <ReportDialog
                          targetType="message"
                          targetId={m.id}
                          trigger={
                            <button aria-label="Report">
                              <Flag className="size-3.5 text-muted-foreground" />
                            </button>
                          }
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
          {user ? (
            <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
              <Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share your thinking…" />
              <Button type="submit" size="icon" aria-label="Send">
                <Send className="size-4" />
              </Button>
            </form>
          ) : (
            <div className="border-t border-border p-3 text-center">
              <Button asChild size="sm">
                <Link to="/auth">Sign in to join</Link>
              </Button>
            </div>
          )}
        </aside>
      </div>
    </Shell>
  );
}
