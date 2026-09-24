import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { notify } from "@/lib/data";

export function FollowButton({ targetId }: { targetId: string }) {
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const key = ["follow", user?.id, targetId];
  const { data: following } = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("follows")
        .select("follower_id")
        .eq("follower_id", user!.id)
        .eq("following_id", targetId)
        .maybeSingle();
      return !!data;
    },
  });
  if (!user || user.id === targetId) return null;
  const toggle = async () => {
    if (following) {
      await supabase.from("follows").delete().eq("follower_id", user.id).eq("following_id", targetId);
    } else {
      await supabase.from("follows").insert({ follower_id: user.id, following_id: targetId });
      void notify({
        user_id: targetId,
        type: "follow",
        title: `${profile?.display_name ?? "Someone"} started following you`,
        link: profile ? `/u/${profile.username}` : null,
      });
    }
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: ["profile-page"] });
  };
  return (
    <Button size="sm" variant={following ? "outline" : "default"} onClick={toggle}>
      {following ? "Following" : "Follow"}
    </Button>
  );
}
