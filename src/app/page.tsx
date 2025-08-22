"use client";
import { useEffect, useMemo, useState } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SessionDebug } from "@/components/SessionDebug";
import { SignOutButton } from "@/components/SignOutButton";
import { RequireAuth } from "@/components/RequireAuth";
import { supabase } from "@/lib/supabase";
import { supaProjects, supaDaily } from "@/data/supaStore";
import type { Project, DailyTask } from "@/data/types";
import { todayStr, priorityScore } from "@/data/utils";
import { profileStore, type Profile } from "@/data/profileStore";

export default function Home() {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [daily, setDaily] = useState<DailyTask[]>([]);
  const [filter, setFilter] = useState("");
  const [newP, setNewP] = useState({ title: "", notes: "", impact: 3, effort: 3, due: "" });
  const [loading, setLoading] = useState(true);

  // Session + data
  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user?.id ?? null;
      if (!mounted) return;
      setUserId(uid);

      if (uid) {
        await Promise.all([loadProfile(), loadProjects(), loadDaily()]);
      }
      setLoading(false);
    })();

    const sub = supabase.auth.onAuthStateChange((_ev, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      if (uid) {
        loadProfile();
        loadProjects();
        loadDaily();
      } else {
        setProfile(null);
        setProjects([]);
        setDaily([]);
      }
    });

    return () => {
      sub.data.subscription.unsubscribe();
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadProfile() {
    const p = await profileStore.get();
    setProfile(p);
  }
  async function loadProjects() {
    setProjects(await supaProjects.list());
  }
  async function loadDaily() {
    setDaily(await supaDaily.listByDate(todayStr()));
  }

  // Derived
  const focus = projects.filter((p) => p.status === "focus");
  const backlog = useMemo(
    () => projects.filter((p) => p.status === "backlog").sort((a, b) => priorityScore(b) - priorityScore(a)),
    [projects]
  );
  const someday = projects.filter((p) => p.status === "someday");
  const done = projects.filter((p) => p.status === "done");
  const filteredBacklog = backlog.filter((p) => p.title.toLowerCase().includes(filter.toLowerCase()));

  // Projects actions
  async function addProject() {
    if (!newP.title.trim() || !userId) return;
    try {
      const created = await supaProjects.create(userId, {
        title: newP.title.trim(),
        notes: newP.notes || undefined,
        status: "backlog",
        impact: Number(newP.impact) || 3,
        effort: Number(newP.effort) || 3,
        due: newP.due || undefined,
        createdAt: "",
        updatedAt: "",
      } as any);
      setProjects((prev) => [created, ...prev]);
      setNewP({ title: "", notes: "", impact: 3, effort: 3, due: "" });
    } catch (e: any) {
      alert(e.message ?? "Erreur création projet");
    }
  }

  async function moveTo(id: string, status: Project["status"]) {
    try {
      const prev = projects;
      setProjects((ps) => ps.map((p) => (p.id === id ? { ...p, status } : p)));
      await supaProjects.update(id, { status });
    } catch (e: any) {
      if (String(e.message).includes("Un seul projet phare")) {
        alert("Tu as déjà un projet phare. Termine-le ou rétrograde-le d'abord.");
      } else {
        alert(e.message ?? "Erreur mise à jour projet");
      }
      loadProjects();
    }
  }

  async function removeProject(id: string) {
    try {
      setProjects((ps) => ps.filter((p) => p.id !== id));
      await supaProjects.remove(id);
    } catch (e: any) {
      alert(e.message ?? "Erreur suppression projet");
      loadProjects();
    }
  }

  // Daily actions
  const todays = daily;
  const canFocusMore = focus.length < 1;
  const remaining = Math.max(0, 3 - todays.length);

  async function addDaily(text: string, projectId?: string) {
    if (!text.trim() || remaining <= 0 || !userId) return;
    try {
      const created = await supaDaily.create(userId, {
        text: text.trim(),
        projectId,
        done: false,
        date: todayStr(),
      });
      setDaily((prev) => [created, ...prev]);
    } catch (e: any) {
      alert(e.message ?? "Erreur création tâche");
    }
  }

  async function toggleDaily(id: string) {
    try {
      setDaily((ds) => ds.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
      const cur = daily.find((t) => t.id === id);
      await supaDaily.update(id, { done: !cur?.done });
    } catch (e: any) {
      alert(e.message ?? "Erreur mise à jour tâche");
      loadDaily();
    }
  }

  async function removeDaily(id: string) {
    try {
      setDaily((ds) => ds.filter((t) => t.id !== id));
      await supaDaily.remove(id);
    } catch (e: any) {
      alert(e.message ?? "Erreur suppression tâche");
      loadDaily();
    }
  }

  // Revue hebdo stockée dans profiles.last_review_at
  const needsReview = !profile?.last_review_at
    ? true
    : (Date.now() - new Date(profile.last_review_at).getTime()) / 86400000 >= 7;

  async function markReviewNow() {
    if (!userId) return;
    const now = new Date().toISOString();
    try {
      await profileStore.update(userId, { last_review_at: now });
      setProfile((p) => (p ? { ...p, last_review_at: now } : p));
    } catch (e: any) {
      alert(e.message ?? "Erreur revue");
    }
  }

  // Reset toutes MES données (conserve la session)
  async function resetAllData() {
    if (!userId) return;
    if (!confirm("Supprimer TOUS tes projets et tâches ?")) return;
    try {
      await supabase.from("daily_tasks").delete().eq("user_id", userId);
      await supabase.from("projects").delete().eq("user_id", userId);
      setProjects([]);
      setDaily([]);
    } catch (e: any) {
      alert(e.message ?? "Erreur reset");
    }
  }

  if (loading) return <div className="min-h-screen grid place-items-center">Chargement…</div>;

  return (
    <RequireAuth>
      <div className="min-h-screen p-6">
        <header className="max-w-6xl mx-auto mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-blue-600 relative">
              <div className="absolute inset-0 m-auto w-3 h-3 rounded-full bg-blue-600" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold">FocusOne</h1>
          </div>

          <div className="flex items-center gap-3">
            <SessionDebug />
            <SignOutButton />

            <button
              className={`px-3 py-2 rounded-xl shadow ${
                needsReview ? "bg-amber-200 text-amber-900" : "bg-white dark:bg-gray-900"
              } hover:shadow-md`}
              onClick={markReviewNow}
              title="Marquer la revue hebdo comme faite"
            >
              {needsReview ? "Revue hebdo due" : "Revue ok"}
            </button>

            <ThemeToggle />

            <button
              className="px-3 py-2 rounded-xl bg-white dark:bg-gray-900 shadow hover:shadow-md"
              onClick={resetAllData}
              title="Supprimer tous mes projets/tâches"
            >
              Reset
            </button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Backlog */}
          <section className="md:col-span-1 bg-white dark:bg-gray-900 rounded-2xl shadow p-4 space-y-4">
            <h2 className="text-xl font-semibold">Ajouter un projet</h2>
            <div className="space-y-2">
              <input className="w-full border rounded-xl px-3 py-2 bg-transparent"
                placeholder="Titre du projet" value={newP.title}
                onChange={(e) => setNewP({ ...newP, title: e.target.value })} />
              <textarea className="w-full border rounded-xl px-3 py-2 bg-transparent"
                placeholder="Notes (optionnel)" value={newP.notes}
                onChange={(e) => setNewP({ ...newP, notes: e.target.value })} />
              <div className="grid grid-cols-3 gap-2">
                <label className="text-sm">Impact
                  <input type="number" min={1} max={5} className="w-full border rounded-xl px-2 py-1 bg-transparent"
                    value={newP.impact} onChange={(e) => setNewP({ ...newP, impact: +e.target.value })} />
                </label>
                <label className="text-sm">Effort
                  <input type="number" min={1} max={5} className="w-full border rounded-xl px-2 py-1 bg-transparent"
                    value={newP.effort} onChange={(e) => setNewP({ ...newP, effort: +e.target.value })} />
                </label>
                <label className="text-sm">Échéance
                  <input type="date" className="w-full border rounded-xl px-2 py-1 bg-transparent"
                    value={newP.due} onChange={(e) => setNewP({ ...newP, due: e.target.value })} />
                </label>
              </div>
              <button className="w-full bg-blue-600 text-white rounded-xl py-2 hover:opacity-90" onClick={addProject}>
                Ajouter au backlog
              </button>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Backlog priorisé</h3>
                <input className="border rounded-xl px-2 py-1 text-sm bg-transparent"
                  placeholder="Filtrer…" value={filter} onChange={(e) => setFilter(e.target.value)} />
              </div>
              <ul className="space-y-2 max-h-[50vh] overflow-auto pr-1">
                {filteredBacklog.map((p) => (
                  <li key={p.id} className="border rounded-xl p-3 hover:shadow">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{p.title}</div>
                      <div className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800">
                        Score {priorityScore(p)}
                      </div>
                    </div>
                    {p.due && (
                      <div className={`text-xs mt-1 ${new Date(p.due) < new Date() ? "text-red-500" : "text-gray-500"}`}>
                        Échéance : {p.due}
                      </div>
                    )}
                    {p.notes && <p className="text-sm mt-1 text-gray-700 dark:text-gray-300">{p.notes}</p>}
                    <div className="mt-2 flex gap-2 text-sm">
                      <button
                        className={`px-2 py-1 rounded-lg border ${focus.length >= 1 ? "opacity-40 cursor-not-allowed" : ""}`}
                        disabled={focus.length >= 1}
                        onClick={() => moveTo(p.id, "focus")}
                      >
                        Projet phare
                      </button>
                      <button className="px-2 py-1 rounded-lg border" onClick={() => moveTo(p.id, "someday")}>Someday</button>
                      <button className="px-2 py-1 rounded-lg border" onClick={() => moveTo(p.id, "done")}>Terminé</button>
                      <button className="px-2 py-1 rounded-lg border" onClick={() => removeProject(p.id)}>Suppr</button>
                    </div>
                  </li>
                ))}
                {filteredBacklog.length === 0 && <p className="text-sm text-gray-500">Aucun projet dans le backlog.</p>}
              </ul>
            </div>
          </section>

          {/* Focus & Daily 3 */}
          <section className="md:col-span-1 bg-white dark:bg-gray-900 rounded-2xl shadow p-4 space-y-4">
            <h2 className="text-xl font-semibold">Projet phare (WIP=1)</h2>
            {focus.length === 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Choisis un projet dans le backlog et définis-le comme <b>projet phare</b>.
              </p>
            ) : (
              focus.map((p) => (
                <div key={p.id} className="border rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-lg font-semibold">{p.title}</div>
                      {p.due && (
                        <div className={`text-xs ${new Date(p.due) < new Date() ? "text-red-500" : "text-gray-500"}`}>
                          Échéance : {p.due}
                        </div>
                      )}
                      {p.notes && <p className="mt-2 text-sm whitespace-pre-wrap">{p.notes}</p>}
                      <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        Impact {p.impact} · Effort {p.effort} · Score {priorityScore(p)}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button className="px-3 py-1 rounded-lg border" onClick={() => moveTo(p.id, "backlog")}>
                        Mettre en attente
                      </button>
                      <button className="px-3 py-1 rounded-lg border" onClick={() => moveTo(p.id, "done")}>
                        Terminé
                      </button>
                      <button className="px-3 py-1 rounded-lg border" onClick={() => removeProject(p.id)}>
                        Suppr
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-semibold">Règle des 3 (aujourd'hui)</h3>
                    <DailyThree todays={todays} add={(t) => addDaily(t, p.id)} toggle={toggleDaily} remove={removeDaily} />
                  </div>
                </div>
              ))
            )}

            {focus.length === 0 && (
              <div className="border rounded-2xl p-4">
                <h3 className="font-semibold">Règle des 3 (aujourd'hui)</h3>
                <DailyThree todays={todays} add={(t) => addDaily(t)} toggle={toggleDaily} remove={removeDaily} />
              </div>
            )}
          </section>

          {/* Someday & Done */}
          <section className="md:col-span-1 bg-white dark:bg-gray-900 rounded-2xl shadow p-4 space-y-4">
            <h2 className="text-xl font-semibold">Someday / Maybe</h2>
            <ul className="space-y-2 max-h-[35vh] overflow-auto pr-1">
              {someday.map((p) => (
                <li key={p.id} className="border rounded-xl p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs">Score {priorityScore(p)}</div>
                  </div>
                  <div className="mt-2 flex gap-2 text-sm">
                    <button className="px-2 py-1 rounded-lg border" onClick={() => moveTo(p.id, "backlog")}>
                      Replacer backlog
                    </button>
                    <button className="px-2 py-1 rounded-lg border" onClick={() => moveTo(p.id, "done")}>
                      Terminé
                    </button>
                  </div>
                </li>
              ))}
              {someday.length === 0 && <p className="text-sm text-gray-500">Rien ici pour l'instant.</p>}
            </ul>

            <h2 className="text-xl font-semibold mt-4">Terminé ✅</h2>
            <ul className="space-y-2 max-h-[35vh] overflow-auto pr-1">
              {done.map((p) => (
                <li key={p.id} className="border rounded-xl p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-gray-500">Fini</div>
                  </div>
                  <div className="mt-2 flex gap-2 text-sm">
                    <button className="px-2 py-1 rounded-lg border" onClick={() => moveTo(p.id, "backlog")}>
                      Reprendre
                    </button>
                    <button className="px-2 py-1 rounded-lg border" onClick={() => removeProject(p.id)}>
                      Suppr
                    </button>
                  </div>
                </li>
              ))}
              {done.length === 0 && <p className="text-sm text-gray-500">Tu verras ta pile de victoires ici 😌</p>}
            </ul>
          </section>
        </main>

        <footer className="max-w-6xl mx-auto mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Conseil : garde <b>1 projet phare</b> + fais <b>3 tâches par jour</b>. Le reste va au backlog ou Someday.</p>
        </footer>
      </div>
    </RequireAuth>
  );
}

function DailyThree({
  todays, add, toggle, remove,
}: {
  todays: DailyTask[];
  add: (text: string) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
}) {
  const [text, setText] = useState("");
  const remaining = Math.max(0, 3 - todays.length);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          className="flex-1 border rounded-xl px-3 py-2 bg-transparent"
          placeholder={remaining > 0 ? `Ajoute ${remaining} tâche${remaining > 1 ? "s" : ""} max…` : "Tu as déjà 3 tâches"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={remaining <= 0}
        />
        <button
          className={`px-3 py-2 rounded-xl border ${remaining <= 0 || !text.trim() ? "opacity-40 cursor-not-allowed" : ""}`}
          disabled={remaining <= 0 || !text.trim()}
          onClick={() => { add(text.trim()); setText(""); }}
        >
          Ajouter
        </button>
      </div>
      <ul className="space-y-2">
        {todays.map((t) => (
          <li key={t.id} className="flex items-center gap-2 border rounded-xl p-2">
            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
            <span className={`flex-1 ${t.done ? "line-through text-gray-500" : ""}`}>{t.text}</span>
            <button className="text-xs px-2 py-1 rounded-lg border" onClick={() => remove(t.id)}>Suppr</button>
          </li>
        ))}
        {todays.length === 0 && <p className="text-sm text-gray-500">Choisis 1–3 petites tâches “gagnantes”.</p>}
      </ul>
    </div>
  );
}
