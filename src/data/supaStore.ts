import { supabase } from "@/lib/supabase";
import type { Project, DailyTask } from "./types";

type ProjectRow = {
  id: string; user_id: string; title: string; notes: string | null;
  status: "focus" | "backlog" | "someday" | "done";
  impact: number; effort: number; due: string | null;
  created_at: string; updated_at: string;
};

type DailyTaskRow = {
  id: string; user_id: string; project_id: string | null;
  text: string; done: boolean; date: string; created_at: string;
};

const toProject = (r: ProjectRow): Project => ({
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

const toDaily = (r: DailyTaskRow): DailyTask => ({
  id: r.id,
  projectId: r.project_id ?? undefined,
  text: r.text,
  done: r.done,
  date: r.date.slice(0, 10),
});

export const supaProjects = {
  async list(): Promise<Project[]> {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return (data as ProjectRow[] | null)?.map(toProject) ?? [];
  },

  async create(
    userId: string,
    p: Omit<Project, "id" | "createdAt" | "updatedAt">
  ): Promise<Project> {
    const insert = {
      user_id: userId,
      title: p.title,
      notes: p.notes ?? null,
      status: p.status,
      impact: p.impact,
      effort: p.effort,
      due: p.due ?? null,
    };
    const { data, error } = await supabase.from("projects").insert(insert).select("*").single();
    if (error) throw error;
    return toProject(data as ProjectRow);
  },

  async update(
    id: string,
    patch: Partial<Pick<Project, "title" | "notes" | "status" | "impact" | "effort" | "due">>
  ): Promise<void> {
    const payload: Partial<{
      title: string;
      notes: string | null;
      status: Project["status"];
      impact: number;
      effort: number;
      due: string | null;
    }> = {};
    if (patch.title !== undefined) payload.title = patch.title;
    if ("notes" in patch) payload.notes = patch.notes ?? null;
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.impact !== undefined) payload.impact = patch.impact;
    if (patch.effort !== undefined) payload.effort = patch.effort;
    if ("due" in patch) payload.due = patch.due ?? null;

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
    return (data as DailyTaskRow[] | null)?.map(toDaily) ?? [];
  },

  async create(userId: string, t: Omit<DailyTask, "id">): Promise<DailyTask> {
    const insert = {
      user_id: userId,
      project_id: t.projectId ?? null,
      text: t.text,
      done: t.done,
      date: t.date,
    };
    const { data, error } = await supabase.from("daily_tasks").insert(insert).select("*").single();
    if (error) throw error;
    return toDaily(data as DailyTaskRow);
  },

  async update(
    id: string,
    patch: Partial<Pick<DailyTask, "text" | "done" | "projectId">>
  ): Promise<void> {
    const payload: { text?: string; done?: boolean; project_id?: string | null } = {};
    if (patch.text !== undefined) payload.text = patch.text;
    if (patch.done !== undefined) payload.done = patch.done;
    if ("projectId" in patch) payload.project_id = patch.projectId ?? null;

    const { error } = await supabase.from("daily_tasks").update(payload).eq("id", id);
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("daily_tasks").delete().eq("id", id);
    if (error) throw error;
  },
};
