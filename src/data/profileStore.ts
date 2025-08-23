import { supabase } from "@/lib/supabase";
import type { PostgrestError } from "@supabase/supabase-js";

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
    const { data, error } = await supabase.from("profiles").select("*").single();
    if (error) {
      if ((error as PostgrestError).code === "PGRST116") return null;
      throw error;
    }
    return data as Profile;
  },

  async update(id: string, patch: Partial<Profile>): Promise<void> {
    const { error } = await supabase.from("profiles").update(patch).eq("id", id);
    if (error) throw error;
  },
};
