import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Flag, MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/UserAvatar";
import { ReportDialog } from "@/components/ReportDialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { fetchProfileMap, notify, type MiniProfile } from "@/lib/data";
import { REACTION_KINDS } from "@/lib/brand";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";

export type PostRow = {
  id: string;
  author_id: string;
  type: string;
  title: string | null;
  body: string;
  created_at: string;
};

export type Reaction = { target_id: string; user_id: string; kind: string; id: string };

export function PostCard({
  post,
  author,
  reactions,
  onChange,
}: {
  post: PostRow;
  author?: MiniProfile;
  reactions: Reaction[];
  onChange: () => void;
}) {
  const { user, isStaff } = useAuth();
  const [showReplies, setShowReplies] = useState(false);

  const react = async (kind: string) => {
    if (!user) return;
    const mine = reactions.find((r) => r.user_id === user.id && r.kind === kind);
    if (mine) await supabase.from("reactions").delete().eq("id", mine.id);
    else {
      await supabase.from("reactions").insert({ user_id: user.id, target_type: "post", target_id: post.id, kind });
      if (post.author_id !== user.id)
        void notify({ user_id: post.author_id, type: "reaction", title: "Someone reacted to your post", link: "/feed" });
    }
    onChange();
  };

  const save = async () => {
    if (!user) return;
    const { error } = await supabase.from("saved_items").insert({ user_id: user.id, item_type: "post", item_id: post.id });
    toast[error ? "error" : "success"](error ? "Already saved." : "Saved.");
  };

  const remove = async () => {
    await supabase.from("posts").delete().eq("id", post.id);
    onChange();
  };

  return (
    <article className="panel p-5">
      <header className="flex items-center gap-3">
        <UserAvatar name={author?.display_name} url={author?.avatar_url} />
        <div className="min-w-0 flex-1">
          {author ? (
            <Link to="/u/$username" params={{ username: author.username }} className="text-sm font-semibold hover:underline">
              {author.display_name}
            </Link>
          ) : (
            <span className="text-sm font-semibold">Member</span>
          )}
          <p className="text-xs text-muted-foreground">{timeAgo(post.created_at)}</p>
        </div>
        <Badge variant="secondary">{post.type}</Badge>
      </header>
      {post.title ? <h3 className="mt-4 font-display text-lg font-semibold">{post.title}</h3> : null}
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{post.body}</p>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {REACTION_KINDS.map((r) => {
          const list = reactions.filter((x) => x.kind === r.kind);
          const mine = !!user && list.some((x) => x.user_id === user.id);
          return (
            <button
              key={r.kind}
              onClick={() => react(r.kind)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                mine ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {r.label} {list.length ? list.length : ""}
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Replies" onClick={() => setShowReplies((v) => !v)}>
            <MessageSquare className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Save" onClick={save}>
            <Bookmark className="size-4" />
          </Button>
          {user && (post.author_id === user.id || isStaff) ? (
            <Button variant="ghost" size="icon" aria-label="Delete" onClick={remove}>
              <Trash2 className="size-4" />
            </Button>
          ) : (
            <ReportDialog
              targetType="post"
              targetId={post.id}
              trigger={
                <Button variant="ghost" size="icon" aria-label="Report">
                  <Flag className="size-4" />
                </Button>
              }
            />
          )}
        </div>
      </div>
      {showReplies ? <Replies post={post} /> : null}
    </article>
  );
}

function Replies({ post }: { post: PostRow }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const key = ["replies", post.id];
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data } = await supabase.from("post_replies").select("*").eq("post_id", post.id).order("created_at");
      const rows = data ?? [];
      return { rows, profiles: await fetchProfileMap(rows.map((r) => r.author_id)) };
    },
  });
  const send = async () => {
    if (!user || !body.trim()) return;
    const { error } = await supabase.from("post_replies").insert({ post_id: post.id, author_id: user.id, body: body.trim() });
    if (error) return toast.error("Reply failed.");
    if (post.author_id !== user.id)
      void notify({ user_id: post.author_id, type: "reply", title: "New reply to your post", body: body.trim().slice(0, 120), link: "/feed" });
    setBody("");
    qc.invalidateQueries({ queryKey: key });
  };
  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4">
      {data?.rows.map((r) => (
        <div key={r.id} className="flex gap-2">
          <UserAvatar name={data.profiles[r.author_id]?.display_name} url={data.profiles[r.author_id]?.avatar_url} className="size-7" />
          <div>
            <p className="text-xs font-semibold">
              {data.profiles[r.author_id]?.display_name ?? "Member"}{" "}
              <span className="font-normal text-muted-foreground">{timeAgo(r.created_at)}</span>
            </p>
            <p className="text-sm">{r.body}</p>
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <Textarea rows={1} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a reply…" />
        <Button onClick={send}>Reply</Button>
      </div>
    </div>
  );
}

/** Loads posts plus authors and reactions in one query. */
export function usePosts(key: unknown[], loader: () => PromiseLike<{ data: PostRow[] | null }>) {
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data } = await loader();
      const posts = data ?? [];
      const [profiles, { data: reactions }] = await Promise.all([
        fetchProfileMap(posts.map((p) => p.author_id)),
        posts.length
          ? supabase.from("reactions").select("id, target_id, user_id, kind").eq("target_type", "post").in("target_id", posts.map((p) => p.id))
          : Promise.resolve({ data: [] as Reaction[] }),
      ]);
      return { posts, profiles, reactions: (reactions ?? []) as Reaction[] };
    },
  });
}
