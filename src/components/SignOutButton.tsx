"use client";
import { supabase } from "@/lib/supabase";
export function SignOutButton() {
  return (
    <button
      className="px-3 py-2 rounded-xl border"
      onClick={async ()=>{ const { error } = await supabase.auth.signOut(); if (error) alert(error.message); }}
    >
      Se déconnecter
    </button>
  );
}
