export type Project = {
  id: string;
  title: string;
  notes?: string;
  status: "focus" | "backlog" | "someday" | "done";
  impact: number;
  effort: number;
  due?: string;      // ISO date
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type DailyTask = {
  id: string;
  projectId?: string;
  text: string;
  done: boolean;
  date: string;      // yyyy-mm-dd
};
