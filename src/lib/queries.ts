import "server-only";
import { db } from "./db";
import { toActivityDTO, toLabelDTO, toTaskDTO, type TaskRow } from "./mappers";
import { sortByPosition } from "./position";
import type { LabelDTO, TaskDTO } from "./types";
import { buildDashboard } from "./dashboard";
import { ACTIVITY_TYPES } from "./constants";

export async function getProjects(workspaceId: string) {
    const projects = await db.project.findMany({
        where: { workspaceId, archivedAt: null },
        orderBy: { createdAt: "asc" },
        include: { tasks: { select: { status: true } } },
    });
    return projects.map((p: (typeof projects)[number]) => {
        const total = p.tasks.length;
        const done = p.tasks.filter((t: { status: string }) => t.status === "DONE").length;
        return {
            id: p.id,
            key: p.key,
            name: p.name,
            description: p.description,
            total,
            done,
            percent: total ? Math.round((done / total) * 100) : 0,
        };
    });
}

export async function getProjectByKey(workspaceId: string, key: string) {
    return db.project.findFirst({ where: { workspaceId, key, archivedAt: null } });
}

export async function getProjectTasks(projectId: string, projectKey: string): Promise<TaskDTO[]> {
    const rows = await db.task.findMany({ where: { projectId }, include: { labels: { select: { labelId: true } } } });
    return sortByPosition(rows.map((t: TaskRow): TaskDTO => toTaskDTO(t, projectKey)));
}

export async function getWorkload(workspaceId: string): Promise<Record<string, number>> {
    const rows = await db.task.groupBy({
        by: ["assigneeId"],
        where: { project: { workspaceId }, status: { not: "DONE" }, assigneeId: { not: null } },
        _count: { _all: true },
    });
    const out: Record<string, number> = {};
    for (const r of rows) if (r.assigneeId) out[r.assigneeId] = r._count._all;
    return out;
}

export async function getNotifications(userId: string) {
    const rows = await db.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { activity: true },
    });
    return rows.map(
        (n: { id: string; readAt: Date | null; activity: Parameters<typeof toActivityDTO>[0] }) => ({
            id: n.id,
            read: !!n.readAt,
            activity: toActivityDTO(n.activity),
        }),
    );
}

export async function countUnread(userId: string) {
    return db.notification.count({ where: { userId, readAt: null } });
}

export async function getLabels(workspaceId: string): Promise<LabelDTO[]> {
    const rows = await db.label.findMany({ where: { workspaceId }, orderBy: { name: "asc" } });
    return rows.map(toLabelDTO);
}

export async function getDashboard(workspaceId: string, userId: string) {
    const [tasks, activity] = await Promise.all([
        db.task.findMany({
            // archived projects don't count towards the numbers (a small improvement on TaskFlow)
            where: { project: { workspaceId, archivedAt: null } },
            select: {
                id: true,
                number: true,
                title: true,
                status: true,
                dueDate: true,
                assigneeId: true,
                project: { select: { key: true, name: true } },
            },
        }),
        db.activity.findMany({ where: { workspaceId }, orderBy: { createdAt: "desc" }, take: 10 }),
    ]);
    return { ...buildDashboard(tasks, userId, Date.now()), activity: activity.map(toActivityDTO) };
}

export const ACTIVITY_PAGE_SIZE = 25;

export async function getActivityPage(workspaceId: string, opts: { type?: string; page: number }) {
    const type = ACTIVITY_TYPES.find((t) => t === opts.type);
    const rows = await db.activity.findMany({
        where: { workspaceId, ...(type ? { type } : {}) },
        orderBy: { createdAt: "desc" },
        skip: (opts.page - 1) * ACTIVITY_PAGE_SIZE,
        take: ACTIVITY_PAGE_SIZE + 1, 
    });
    return {
        items: rows.slice(0, ACTIVITY_PAGE_SIZE).map(toActivityDTO),
        hasMore: rows.length > ACTIVITY_PAGE_SIZE,
        type,
    };
}