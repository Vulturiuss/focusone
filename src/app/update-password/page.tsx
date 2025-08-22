"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

/**
 * Cette page fonctionne ainsi :
 * - L’utilisateur clique le lien reçu par email (reset).
 * - Supabase attache une session de récupération à l’onglet.
 * - On appelle supabase.auth.updateUser({ password }) pour définir le nouveau MDP.
 */
export default function UpdatePassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<"checking"|"ready"|"no-session"|"saving">("checking");
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    (async () => {
      // Vérifie que la session de récupération est bien présente
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (data.session?.user) setStatus("ready");
      else setStatus("no-session"); // lien invalide/expiré ou ouvert dans un autre navigateur
    })();
    return () => { mounted = false; };
  }, []);

  const submit = async () => {
    if (password.length < 8) return alert("Mot de passe trop court (8+ caractères).");
    if (password !== confirm) return alert("Les mots de passe ne correspondent pas.");
    setStatus("saving");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setStatus("ready");
      return alert(error.message);
    }
    alert("Mot de passe mis à jour ✅");
    router.push("/"); // retour à l'app
  };

  if (status === "checking") {
    return <div className="min-h-screen flex items-center justify-center">Vérification du lien…</div>;
  }

  if (status === "no-session") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 p-6 rounded-2xl shadow space-y-3">
          <h1 className="text-xl font-bold">Lien invalide ou expiré</h1>
          <p className="text-sm">
            Ré-essaie depuis <b>le même navigateur</b> où tu utilisais l’app,
            ou renvoie un email via la page <code>/login</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-gray-900 p-6 rounded-2xl shadow space-y-4">
        <h1 className="text-2xl font-bold">Nouveau mot de passe</h1>
        <input
          className="w-full border rounded-xl px-3 py-2 bg-transparent"
          type="password" placeholder="Nouveau mot de passe (8+)"
          value={password} onChange={(e)=>setPassword(e.target.value)}
        />
        <input
          className="w-full border rounded-xl px-3 py-2 bg-transparent"
          type="password" placeholder="Confirmer le mot de passe"
          value={confirm} onChange={(e)=>setConfirm(e.target.value)}
        />
        <button
          className="w-full bg-blue-600 text-white rounded-xl py-2 disabled:opacity-50"
          onClick={submit} disabled={status!=="ready"}
        >
          {status === "saving" ? "Enregistrement…" : "Mettre à jour"}
        </button>
      </div>
    </div>
  );
}
