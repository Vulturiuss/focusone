import type { Metadata } from "next";
import Link from "next/link";
import { GetStartedButton } from "@/components/GetStartedButton";

export const metadata: Metadata = {
  title: "FocusOne — Moins de projets, plus d’impact",
  description:
    "Fixe 1 projet phare, fais 3 tâches par jour. Backlog, Someday, revue hebdo. Simple et (enfin) tenable.",
  openGraph: {
    title: "FocusOne — Moins de projets, plus d’impact",
    description:
      "Fixe 1 projet phare, fais 3 tâches par jour. Backlog, Someday, revue hebdo.",
    url: "https://focusone-cxcm.vercel.app/landing",
    siteName: "FocusOne",
  },
  twitter: { card: "summary_large_image", title: "FocusOne", description: "WIP=1 + règle des 3" },
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      {/* Nav */}
      <header className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-blue-600 relative">
            <div className="absolute inset-0 m-auto w-3 h-3 rounded-full bg-blue-600" />
          </div>
          <span className="font-semibold">FocusOne</span>
        </div>
        <nav className="flex items-center gap-3">
            <Link href="/login" className="px-3 py-1 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-900">
                Se connecter
            </Link>
            <GetStartedButton />
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 py-10 md:py-16 grid md:grid-cols-2 gap-8">
        <div className="space-y-5">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            Moins de projets, <span className="text-blue-600">plus d’impact</span>.
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            FocusOne t’aide à garder <b>1 projet phare</b> et à ne faire que <b>3 tâches</b> par jour.
            Le reste va au backlog. Simple, réaliste, efficace.
          </p>
          <div className="flex gap-3">
            <GetStartedButton />
          </div>
        </div>

        {/* Mini mockup */}
        <div className="rounded-2xl border bg-gray-50 p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="h-64 md:h-80 rounded-xl bg-white p-4 dark:bg-gray-950">
            <div className="font-semibold mb-2">Projet phare (WIP=1)</div>
            <div className="space-y-3">
              <div className="rounded-xl border p-3 dark:border-gray-800">
                <div className="font-medium">Lancer la landing FocusOne</div>
                <div className="text-xs text-gray-500">Impact 4 · Effort 2 · Échéance : 2025-09-30</div>
                <ul className="mt-2 text-sm list-disc pl-5">
                  <li>Écrire le hero</li>
                  <li>Ajouter 3 bénéfices</li>
                  <li>Mettre le CTA</li>
                </ul>
              </div>
              <div className="rounded-xl border p-3 text-sm dark:border-gray-800">
                <div className="font-medium">Règle des 3 (aujourd’hui)</div>
                <div>☐ Rédiger le pitch · ☐ Captures · ☐ Déployer</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bénéfices */}
      <section className="mx-auto max-w-6xl px-6 py-10 grid md:grid-cols-3 gap-6">
        {[
          ["WIP=1", "Un seul projet phare à la fois. Fini la dispersion."],
          ["Règle des 3", "Trois tâches par jour pour progresser sans t’épuiser."],
          ["Backlog apaisé", "Capture tout, trie par impact/effort, priorise vite."],
          ["Someday/Maybe", "Mets de côté sans culpabilité. Tu y reviendras."],
          ["Revue hebdo", "Un rappel discret pour faire le point chaque semaine."],
          ["Synchronisé", "Sauvegardé dans Supabase, accessible partout."],
        ].map(([title, desc]) => (
          <div key={title} className="rounded-2xl border p-5 bg-white/60 dark:bg-gray-950/60 dark:border-gray-800">
            <div className="text-lg font-semibold mb-1">{title}</div>
            <p className="text-gray-600 dark:text-gray-300">{desc}</p>
          </div>
        ))}
      </section>

      {/* Comment ça marche */}
      <section className="mx-auto max-w-4xl px-6 py-10">
        <h2 className="text-2xl font-bold mb-4">Comment ça marche ?</h2>
        <ol className="grid md:grid-cols-3 gap-6 text-sm">
          {[
            ["1. Choisis ton projet phare", "Dans le backlog, promeus 1 seul projet en « phare »."],
            ["2. Décide tes 3 tâches", "Chaque matin, note 1–3 petites actions gagnantes."],
            ["3. Recommence demain", "Avance un peu tous les jours. Le reste attend."],
          ].map(([t, d]) => (
            <li key={t} className="rounded-2xl border p-5 dark:border-gray-800">
              <div className="font-semibold mb-1">{t}</div>
              <p className="text-gray-600 dark:text-gray-300">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6">
          <GetStartedButton />
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-6 py-10">
        <h2 className="text-2xl font-bold mb-4">FAQ</h2>
        <div className="space-y-4">
          <div>
            <div className="font-medium">Pourquoi 1 projet seulement&nbsp;?</div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Moins de context switch, plus de résultats. Tu peux basculer quand il est terminé.
            </p>
          </div>
          <div>
            <div className="font-medium">Et si j’ai plus de 3 tâches&nbsp;?</div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Note-les dans le backlog. Tu en choisiras 3 demain. La constance bat l’intensité.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl px-6 py-8 text-sm text-gray-500 dark:text-gray-400">
        <div className="flex items-center justify-between">
          <span>© {new Date().getFullYear()} FocusOne</span>
          <div className="flex gap-4">
            <Link href="/login" className="hover:underline">Se connecter</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
