import { supabase } from "@/lib/supabase";
import type { Project, DailyTask } from "./types";

const toProject = (r: any): Project => ({
  id: r.id,
  title: r.title,
  notes: r.notes ?? undefined,
  status: r.status,
  impact: r.impact,
  effort: r.effort,
  due: r.due ?? undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toDaily = (r: any): DailyTask => ({
  id: r.id,
  projectId: r.project_id ?? undefined,
  text: r.text,
  done: r.done,
  date: (typeof r.date === "string" ? r.date : r.date?.toString())?.slice(0, 10),
});

export const supaProjects = {
  async list(): Promise<Project[]> {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(toProject);
  },

  async create(userId: string, p: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> {
    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: userId,
        title: p.title,
        notes: p.notes ?? null,
        status: p.status,
        impact: p.impact,
        effort: p.effort,
        due: p.due ?? null,
      })
      .select("*")
      .single();
    if (error) throw error;
    return toProject(data);
  },

  async update(id: string, patch: Partial<Project>): Promise<void> {
    const payload: any = { ...patch };
    if ("notes" in payload && payload.notes === undefined) payload.notes = null;
    if ("due" in payload && payload.due === undefined) payload.due = null;
    const { error } = await supabase.from("projects").update(payload).eq("id", id);
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw error;
  },
};

export const supaDaily = {
  async listByDate(dateISO: string): Promise<DailyTask[]> {
    const { data, error } = await supabase
      .from("daily_tasks")
      .select("*")
      .eq("date", dateISO)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(toDaily);
  },

  async create(userId: string, t: Omit<DailyTask, "id">): Promise<DailyTask> {
    const { data, error } = await supabase
      .from("daily_tasks")
      .insert({
        user_id: userId,
        project_id: t.projectId ?? null,
        text: t.text,
        done: t.done,
        date: t.date,
      })
      .select("*")
      .single();
    if (error) throw error;
    return toDaily(data);
  },

  async update(id: string, patch: Partial<DailyTask>): Promise<void> {
    const { error } = await supabase.from("daily_tasks").update(patch).eq("id", id);
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("daily_tasks").delete().eq("id", id);
    if (error) throw error;
  },
};
