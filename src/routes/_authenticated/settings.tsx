import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: `Settings — ${BRAND.name}` },
      { name: "description", content: "Edit your profile and account." },
      { property: "og:title", content: `Settings — ${BRAND.name}` },
      { property: "og:description", content: "Edit your profile and account." },
    ],
  }),
  component: Settings,
});

const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 15);

function Settings() {
  const { profile, refreshProfile } = useAuth();
  const [f, setF] = useState({ display_name: "", username: "", bio: "", location: "", avatar_url: "", interests: "", skills: "" });
  useEffect(() => {
    if (profile)
      setF({
        display_name: profile.display_name,
        username: profile.username,
        bio: profile.bio ?? "",
        location: profile.location ?? "",
        avatar_url: profile.avatar_url ?? "",
        interests: profile.interests.join(", "),
        skills: profile.skills.join(", "),
      });
  }, [profile]);
  if (!profile) return <AppShell title="Settings">{null}</AppShell>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const username = f.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (username.length < 3) return toast.error("Username needs at least 3 letters or numbers.");
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: f.display_name.trim().slice(0, 60),
        username,
        bio: f.bio.trim().slice(0, 400) || null,
        location: f.location.trim() || null,
        avatar_url: f.avatar_url.trim() || null,
        interests: list(f.interests),
        skills: list(f.skills),
      })
      .eq("id", profile.id);
    if (error) return toast.error(error.message.includes("unique") ? "That username is taken." : "Could not save.");
    await refreshProfile();
    toast.success("Profile updated.");
  };

  const field = (k: keyof typeof f, label: string, hint?: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );

  return (
    <AppShell title="Settings">
      <form onSubmit={save} className="panel mx-auto max-w-xl space-y-4 p-6">
        {field("display_name", "Display name")}
        {field("username", "Username")}
        <div className="space-y-1.5">
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
        </div>
        {field("location", "Location")}
        {field("avatar_url", "Avatar image link")}
        {field("interests", "Interests", "Separate with commas")}
        {field("skills", "Skills", "Separate with commas")}
        <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
          Personality profile: {profile.personality_linked ? "Linked" : "Not linked yet — coming soon."}
        </div>
        <Button type="submit">Save changes</Button>
      </form>
    </AppShell>
  );
}
