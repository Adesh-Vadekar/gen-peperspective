import { supabase } from "@/integrations/supabase/client";

export type MiniProfile = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
};

export async function fetchProfileMap(ids: (string | null | undefined)[]) {
  const unique = Array.from(new Set(ids.filter(Boolean) as string[]));
  if (unique.length === 0) return {} as Record<string, MiniProfile>;
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, bio")
    .in("id", unique);
  const map: Record<string, MiniProfile> = {};
  for (const p of data ?? []) map[p.id] = p as MiniProfile;
  return map;
}

export async function notify(input: {
  user_id: string;
  type: string;
  title: string;
  body?: string | null;
  link?: string | null;
}) {
  await supabase.from("notifications").insert({
    user_id: input.user_id,
    type: input.type,
    title: input.title,
    body: input.body ?? null,
    link: input.link ?? null,
  });
}

export async function findOrCreateConversation(userId: string, otherId: string) {
  const { data: mine } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", userId);
  const ids = (mine ?? []).map((m) => m.conversation_id);
  if (ids.length) {
    const { data: shared } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .eq("user_id", otherId)
      .in("conversation_id", ids);
    if (shared && shared.length) return shared[0].conversation_id;
  }
  const { data: conv, error } = await supabase
    .from("conversations")
    .insert({})
    .select("id")
    .single();
  if (error || !conv) throw error ?? new Error("Could not start conversation");
  const { error: memberError } = await supabase.from("conversation_members").insert([
    { conversation_id: conv.id, user_id: userId },
    { conversation_id: conv.id, user_id: otherId },
  ]);
  if (memberError) throw memberError;
  return conv.id;
}
