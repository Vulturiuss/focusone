"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function SessionDebug() {
  const [status, setStatus] = useState<"loading"|"signed-in"|"signed-out">("loading");
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (data.session?.user) {
        setStatus("signed-in"); setEmail(data.session.user.email ?? null);
      } else {
        setStatus("signed-out"); setEmail(null);
      }
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (session?.user) { setStatus("signed-in"); setEmail(session.user.email ?? null); }
      else { setStatus("signed-out"); setEmail(null); }
    });
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  return (
    <div className="text-sm p-3 rounded-xl border">
      <div>Auth status: <b>{status}</b></div>
      <div>User email: <b>{email ?? "—"}</b></div>
    </div>
  );
}
