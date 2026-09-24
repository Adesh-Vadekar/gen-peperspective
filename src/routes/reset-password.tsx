import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: `Set a new password — ${BRAND.name}` },
      { name: "description", content: "Choose a new password for your account." },
      { property: "og:title", content: `Set a new password — ${BRAND.name}` },
      { property: "og:description", content: "Choose a new password for your account." },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return toast.error(error.message);
    toast.success("Password updated.");
    navigate({ to: "/feed" });
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={save} className="panel w-full max-w-sm space-y-4 p-7">
        <h1 className="font-display text-2xl font-semibold">New password</h1>
        <Input type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" className="w-full">
          Save password
        </Button>
      </form>
    </div>
  );
}
