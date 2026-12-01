import { STATUSES, type Status } from "./constants";

export type DashTask = {
  id: string;
  number: number;
  title: string;
  status: string;
  dueDate: Date | null;
  assigneeId: string | null;
  project: { key: string; name: string };
};

const WEEK = 7 * 24 * 60 * 60 * 1000;

export function buildDashboard(tasks: DashTask[], userId: string, now: number) {
  const byStatus = STATUSES.map((s) => ({
    status: s as Status,
    count: tasks.filter((t) => t.status === s).length,
  }));
  const total = tasks.length;
  const done = byStatus.find((s) => s.status === "DONE")?.count ?? 0;
  const open = tasks.filter((t) => t.status !== "DONE");

  const load = new Map<string, number>();
  for (const t of open) {
    if (t.assigneeId) load.set(t.assigneeId, (load.get(t.assigneeId) ?? 0) + 1);
  }

  const dueSoon = open
    .filter((t) => t.dueDate && t.dueDate.getTime() <= now + WEEK)
    .sort((a, b) => a.dueDate!.getTime() - b.dueDate!.getTime())
    .slice(0, 6)
    .map((t) => ({
      id: t.id,
      key: `${t.project.key}-${t.number}`,
      projectKey: t.project.key,
      title: t.title,
      dueDate: t.dueDate!.toISOString(),
      overdue: t.dueDate!.getTime() < now,
    }));

  return {
    total,
    done,
    percent: total ? Math.round((done / total) * 100) : 0,
    overdue: open.filter((t) => t.dueDate && t.dueDate.getTime() < now).length,
    mine: open.filter((t) => t.assigneeId === userId).length,
    unassigned: open.filter((t) => !t.assigneeId).length,
    byStatus,
    workload: [...load.entries()].map(([id, count]) => ({ id, count })),
    dueSoon,
  };
}