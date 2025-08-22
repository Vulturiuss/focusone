"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let unsub: { unsubscribe: () => void } | null = null;

    (async () => {
      const { data } = await supabase.auth.getSession();
      const hasUser = !!data.session?.user;
      setSignedIn(hasUser);
      setReady(true);

      // écoute les changements (logout / login)
      const sub = supabase.auth.onAuthStateChange((_event, session) => {
        const ok = !!session?.user;
        setSignedIn(ok);
        if (!ok) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      });
      unsub = sub.data.subscription;

      if (!hasUser) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      }
    })();

    return () => { unsub?.unsubscribe(); };
  }, [router, pathname]);

  if (!ready) {
    return <div className="min-h-screen grid place-items-center">Chargement…</div>;
  }
  if (!signedIn) return null; // redirection en cours

  return <>{children}</>;
}
