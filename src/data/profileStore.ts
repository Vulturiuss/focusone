import { supabase } from "@/lib/supabase";

export type Profile = {
  id: string;
  display_name?: string | null;
  avatar_url?: string | null;
  timezone: string;
  last_review_at?: string | null;
  plan: "free" | "pro";
  created_at: string;
  updated_at: string;
};

export const profileStore = {
  async get(): Promise<Profile | null> {
    // RLS: renvoie le profil du user connecté
    const { data, error } = await supabase.from("profiles").select("*").single();
    if (error) {
      // PGRST116 = no rows, improbable grâce au trigger d'auto-création
      if ((error as any).code === "PGRST116") return null;
      throw error;
    }
    return data as Profile;
  },

  async update(id: string, patch: Partial<Profile>): Promise<void> {
    const { error } = await supabase.from("profiles").update(patch).eq("id", id);
    if (error) throw error;
  },
};
