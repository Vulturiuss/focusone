"use client";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();

    // 🔑 Option B (middleware) : retire le cookie fo-auth
    const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `fo-auth=; Path=/; Max-Age=0; SameSite=Lax${secure}`;

    router.push("/landing"); // ou "/login" si tu préfères
  };

  return (
    <button className="px-3 py-2 rounded-xl border" onClick={handleSignOut}>
      Se déconnecter
    </button>
  );
}
