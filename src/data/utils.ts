export const todayStr = () => new Date().toISOString().slice(0, 10);

export const priorityScore = (p: { impact?: number; effort?: number; due?: string }) => {
  const urgency = !p.due
    ? 0
    : ((d) => (d <= 7 ? 2 : d <= 14 ? 1 : 0))((new Date(p.due).getTime() - Date.now()) / 86400000);
  return 2 * (p.impact ?? 3) - (p.effort ?? 3) + urgency;
};
