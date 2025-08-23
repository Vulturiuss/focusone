"use client";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export function AuthCookieSync() {
  useEffect(() => {
    const set = (on: boolean) => {
      const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? " Secure;" : "";
      document.cookie = on
        ? `fo-auth=1; Path=/; Max-Age=2592000; SameSite=Lax;${secure}`
        : `fo-auth=; Path=/; Max-Age=0; SameSite=Lax;${secure}`;
    };

    supabase.auth.getSession().then(({ data }) => set(!!data.session?.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => set(!!session?.user));
    return () => sub.subscription.unsubscribe();
  }, []);
  return null;
}
