import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BRAND, TOPIC_STATUSES } from "@/lib/brand";
import { timeAgo } from "@/lib/time";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: `Admin — ${BRAND.name}` },
      { name: "description", content: "Moderation and content management." },
      { property: "og:title", content: `Admin — ${BRAND.name}` },
      { property: "og:description", content: "Moderation and content management." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { isStaff, loading } = useAuth();
  if (loading) return <AppShell title="Admin">{null}</AppShell>;
  if (!isStaff)
    return (
      <AppShell title="Admin">
        <EmptyState title="Staff only" description="You don't have access to this area." />
      </AppShell>
    );
  return (
    <AppShell title="Admin">
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="topics">Topics</TabsTrigger>
          <TabsTrigger value="users">Members</TabsTrigger>
          <TabsTrigger value="announce">Announcements</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><Overview /></TabsContent>
        <TabsContent value="reports"><Reports /></TabsContent>
        <TabsContent value="topics"><Topics /></TabsContent>
        <TabsContent value="users"><Users /></TabsContent>
        <TabsContent value="announce"><Announcements /></TabsContent>
      </Tabs>
    </AppShell>
  );
}

function Overview() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const count = async (t: "profiles" | "posts" | "topics" | "perspective_messages") =>
        (await supabase.from(t).select("id", { count: "exact", head: true })).count ?? 0;
      const [members, posts, topics, messages, open] = await Promise.all([
        count("profiles"),
        count("posts"),
        count("topics"),
        count("perspective_messages"),
        supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
      ]);
      return { members, posts, topics, messages, open: open.count ?? 0 };
    },
  });
  const stats = [
    ["Members", data?.members],
    ["Posts", data?.posts],
    ["Topics", data?.topics],
    ["Discussion messages", data?.messages],
    ["Open reports", data?.open],
  ] as const;
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map(([k, v]) => (
        <div key={k} className="panel p-5">
          <p className="text-xs text-muted-foreground">{k}</p>
          <p className="mt-1 font-display text-3xl font-bold">{v ?? "–"}</p>
        </div>
      ))}
    </div>
  );
}

function Reports() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => (await supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(100)).data ?? [],
  });
  const resolve = async (id: string, status: "resolved" | "dismissed") => {
    await supabase.from("reports").update({ status, resolved_at: new Date().toISOString(), resolved_by: user!.id }).eq("id", id);
    await supabase.from("moderation_actions").insert({ actor_id: user!.id, action: `report_${status}`, related_report_id: id });
    qc.invalidateQueries({ queryKey: ["admin-reports"] });
  };
  const removeContent = async (r: { id: string; target_type: string; target_id: string }) => {
    if (r.target_type === "post") await supabase.from("posts").delete().eq("id", r.target_id);
    if (r.target_type === "message")
      await supabase.from("perspective_messages").update({ deleted_at: new Date().toISOString(), deleted_by: user!.id }).eq("id", r.target_id);
    await resolve(r.id, "resolved");
    toast.success("Content removed.");
  };
  if (!data?.length) return <div className="mt-4"><EmptyState title="No reports" /></div>;
  return (
    <div className="mt-4 space-y-3">
      {data.map((r) => (
        <div key={r.id} className="panel flex flex-wrap items-center gap-3 p-4">
          <Badge variant={r.status === "open" ? "default" : "secondary"}>{r.status}</Badge>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{r.reason} · {r.target_type}</p>
            {r.details ? <p className="text-sm text-muted-foreground">{r.details}</p> : null}
            <p className="text-xs text-muted-foreground">{timeAgo(r.created_at)}</p>
          </div>
          {r.status === "open" ? (
            <div className="flex gap-2">
              {r.target_type === "post" || r.target_type === "message" ? (
                <Button size="sm" variant="destructive" onClick={() => removeContent(r)}>Remove content</Button>
              ) : null}
              <Button size="sm" variant="outline" onClick={() => resolve(r.id, "dismissed")}>Dismiss</Button>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Topics() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [persp, setPersp] = useState([{ title: "", description: "", content: "" }]);
  const { data } = useQuery({
    queryKey: ["admin-topics"],
    queryFn: async () => (await supabase.from("topics").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const create = async () => {
    if (!title.trim() || !description.trim()) return toast.error("Title and description are required.");
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36);
    const { data: t, error } = await supabase
      .from("topics")
      .insert({ title: title.trim(), description: description.trim(), slug, status: "draft", created_by: user!.id })
      .select("id")
      .single();
    if (error || !t) return toast.error("Could not create topic.");
    const rows = persp
      .filter((p) => p.title.trim())
      .map((p, i) => ({ topic_id: t.id, title: p.title, description: p.description, content: p.content, display_order: i, created_by: user!.id }));
    if (rows.length) await supabase.from("perspectives").insert(rows);
    setTitle("");
    setDescription("");
    setPersp([{ title: "", description: "", content: "" }]);
    qc.invalidateQueries({ queryKey: ["admin-topics"] });
    toast.success("Topic created as draft.");
  };

  const setStatus = async (id: string, status: string) => {
    await supabase.from("topics").update({ status }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-topics"] });
  };
  const toggleFeatured = async (id: string, featured: boolean) => {
    await supabase.from("topics").update({ featured: !featured }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-topics"] });
  };

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-2">
      <div className="panel space-y-3 p-5">
        <p className="font-display font-semibold">New topic</p>
        <Input placeholder="Topic title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea placeholder="Neutral description" value={description} onChange={(e) => setDescription(e.target.value)} />
        {persp.map((p, i) => (
          <div key={i} className="space-y-2 rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">Perspective {String.fromCharCode(65 + i)}</p>
            <Input placeholder="Title" value={p.title} onChange={(e) => setPersp(persp.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <Input placeholder="Short summary" value={p.description} onChange={(e) => setPersp(persp.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} />
            <Textarea placeholder="Full reasoning" value={p.content} onChange={(e) => setPersp(persp.map((x, j) => (j === i ? { ...x, content: e.target.value } : x)))} />
          </div>
        ))}
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPersp([...persp, { title: "", description: "", content: "" }])}>
            Add perspective
          </Button>
          <Button onClick={create}>Create topic</Button>
        </div>
      </div>
      <div className="space-y-3">
        {data?.map((t) => (
          <div key={t.id} className="panel space-y-2 p-4">
            <div className="flex items-center gap-2">
              <Link to="/topics/$slug" params={{ slug: t.slug }} className="flex-1 font-semibold hover:underline">{t.title}</Link>
              <Badge variant="secondary">{t.status}</Badge>
            </div>
            <div className="flex flex-wrap gap-1">
              {TOPIC_STATUSES.map((s) => (
                <Button key={s} size="sm" variant={t.status === s ? "default" : "outline"} onClick={() => setStatus(t.id, s)}>{s}</Button>
              ))}
              <Button size="sm" variant="ghost" onClick={() => toggleFeatured(t.id, t.featured)}>
                {t.featured ? "Unfeature" : "Feature"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Users() {
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const { data } = useQuery({
    queryKey: ["admin-users", q],
    queryFn: async () => {
      let s = supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(50);
      if (q.trim()) s = s.ilike("username", `%${q.trim()}%`);
      return (await s).data ?? [];
    },
  });
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("profiles").update({ account_status: status }).eq("id", id);
    if (error) return toast.error("Could not update member.");
    await supabase.from("moderation_actions").insert({ actor_id: user!.id, target_user_id: id, action: `set_${status}` });
    qc.invalidateQueries({ queryKey: ["admin-users"] });
  };
  return (
    <div className="mt-4 space-y-3">
      <Input placeholder="Search username" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
      {data?.map((p) => (
        <div key={p.id} className="panel flex flex-wrap items-center gap-3 p-4">
          <div className="min-w-0 flex-1">
            <Link to="/u/$username" params={{ username: p.username }} className="font-semibold hover:underline">{p.display_name}</Link>
            <p className="text-xs text-muted-foreground">@{p.username}</p>
          </div>
          <Badge variant={p.account_status === "active" ? "secondary" : "destructive"}>{p.account_status}</Badge>
          {p.id !== user?.id ? (
            p.account_status === "active" ? (
              <>
                <Button size="sm" variant="outline" onClick={() => setStatus(p.id, "suspended")}>Suspend</Button>
                {isAdmin ? <Button size="sm" variant="destructive" onClick={() => setStatus(p.id, "banned")}>Ban</Button> : null}
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setStatus(p.id, "active")}>Restore</Button>
            )
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Announcements() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const { data } = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: async () => (await supabase.from("announcements").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const create = async () => {
    if (!title.trim() || !body.trim()) return;
    await supabase.from("announcements").insert({ title, body, created_by: user!.id });
    setTitle("");
    setBody("");
    qc.invalidateQueries({ queryKey: ["admin-announcements"] });
  };
  const toggle = async (id: string, active: boolean) => {
    await supabase.from("announcements").update({ active: !active }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-announcements"] });
  };
  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-2">
      <div className="panel space-y-3 p-5">
        <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea placeholder="Message" value={body} onChange={(e) => setBody(e.target.value)} />
        <Button onClick={create}>Post announcement</Button>
      </div>
      <div className="space-y-3">
        {data?.map((a) => (
          <div key={a.id} className="panel flex items-center gap-3 p-4">
            <div className="flex-1">
              <p className="font-semibold">{a.title}</p>
              <p className="text-sm text-muted-foreground">{a.body}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => toggle(a.id, a.active)}>{a.active ? "Hide" : "Show"}</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
