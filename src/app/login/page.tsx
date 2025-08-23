"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getErrorMessage } from "@/lib/error";

type Mode = "login" | "signup" | "magic";

/** Wrapper requis par Next.js autour d'un composant qui utilise useSearchParams */
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Chargement…</div>}>
      <LoginInner />
    </Suspense>
  );
}

/** Le composant réel de la page */
function LoginInner() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  // ✅ remplace 'origin' par une variable unique utilisable en prod
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  const emailValid = useMemo(() => /\S+@\S+\.\S+/.test(email), [email]);
  const canSubmit = mode === "magic" ? emailValid : emailValid && password.length >= 8;

  // Déjà connecté ? → redirige vers next
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (data.session?.user) router.replace(next);
    })();
    return () => { mounted = false; };
  }, [router, next]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!canSubmit) return;

    try {
      setLoading(true);
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(next);
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: siteUrl },
        });
        if (error) throw error;
        if (data.session) router.push(next);
        else setMsg({ type: "success", text: "Compte créé ✅. Vérifie ta boîte." });
      } else {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: siteUrl },
        });
        if (error) throw error;
        setMsg({ type: "success", text: "Magic link envoyé ✉️. Ouvre-le dans ce navigateur." });
      }
    } catch (err: unknown) {
      setMsg({ type: "error", text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  const onForgotPassword = async () => {
    setMsg(null);
    if (!emailValid) {
      setMsg({ type: "info", text: "Entre un email valide d’abord." });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${siteUrl}/update-password`,
      });
      if (error) throw error;
      setMsg({ type: "success", text: "Email de réinitialisation envoyé ✉️." });
    } catch (err: unknown) {
      setMsg({ type: "error", text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* En-tête / branding */}
        <div className="flex items-center justify-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-full border-2 border-blue-600 relative">
            <div className="absolute inset-0 m-auto w-3 h-3 rounded-full bg-blue-600" />
          </div>
          <h1 className="text-2xl font-bold">FocusOne</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow border border-gray-100/70 dark:border-gray-800/70">
          {/* Tabs */}
          <div className="grid grid-cols-3 rounded-xl border mb-6 overflow-hidden">
            <TabButton active={mode === "login"} onClick={() => setMode("login")}>
              Se connecter
            </TabButton>
            <TabButton active={mode === "signup"} onClick={() => setMode("signup")}>
              Créer un compte
            </TabButton>
            <TabButton active={mode === "magic"} onClick={() => setMode("magic")}>
              Magic link
            </TabButton>
          </div>

          {/* Messages */}
          {msg && (
            <div
              className={`mb-4 rounded-xl px-3 py-2 text-sm ${
                msg.type === "success"
                  ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300"
                  : msg.type === "error"
                  ? "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300"
                  : "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300"
              }`}
              role="status"
            >
              {msg.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="ton@email"
                className={`w-full border rounded-xl px-3 py-2 bg-transparent ${
                  email && !emailValid ? "border-red-500" : ""
                }`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!email && !emailValid}
                aria-describedby="email-help"
              />
              <p id="email-help" className="text-xs text-gray-500">
                Utilise le même email pour login et réinitialisation.
              </p>
            </div>

            {mode !== "magic" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium">
                    Mot de passe
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={onForgotPassword}
                      className="text-xs underline hover:opacity-80"
                      disabled={loading}
                    >
                      Mot de passe oublié ?
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder={mode === "signup" ? "8+ caractères" : "Mot de passe"}
                    className="w-full border rounded-xl px-3 py-2 pr-16 bg-transparent"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded-lg border"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  >
                    {showPw ? "Masquer" : "Afficher"}
                  </button>
                </div>

                {/* Indicateur de robustesse en mode signup */}
                {mode === "signup" && (
                  <PasswordStrength password={password} />
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white rounded-xl py-2 mt-2 disabled:opacity-50"
              disabled={!canSubmit || loading}
            >
              {loading ? (mode === "login" ? "Connexion..." : mode === "signup" ? "Création..." : "Envoi...") : (
                mode === "login" ? "Se connecter" : mode === "signup" ? "Créer mon compte" : "Envoyer un magic link"
              )}
            </button>
          </form>

          {/* Aide contextuelle */}
          <div className="mt-4 text-xs text-gray-500 leading-relaxed">
            <ul className="list-disc pl-5 space-y-1">
              <li>
                En dev, tu peux <b>désactiver la confirmation email</b> dans Supabase pour un accès immédiat.
              </li>
              <li>
                Les sessions sont <b>persistées</b> : pas besoin de te reconnecter à chaque fois.
              </li>
            </ul>
          </div>
        </div>

        {/* Pied de page discret */}
        <p className="text-center text-xs text-gray-500 mt-4">
          Astuce : appuie sur <kbd className="px-1 rounded border">Entrée</kbd> pour soumettre.
        </p>
      </div>
    </div>
  );
}

/* ========== Composants locaux ========== */

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400"
      }`}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const score = useMemo(() => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[a-z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return Math.min(s, 4); // 0..4
  }, [password]);

  const labels = ["Très faible", "Faible", "Moyen", "Bon", "Fort"] as const;

  return (
    <div className="space-y-1">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded ${score > i ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-800"}`}
          />
        ))}
      </div>
      <div className="text-xs text-gray-500">
        Robustesse : <b>{labels[score]}</b>
      </div>
    </div>
  );
}
