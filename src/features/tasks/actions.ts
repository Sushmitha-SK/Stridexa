"use server";

import { requireWorkspace, getMembers } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordActivity } from "@/lib/activity";
import { TaskRow, toTaskDTO } from "@/lib/mappers";
import { can, canSetAssignee, canSetReviewer } from "@/lib/permissions";
import { positionBetween, sortByPosition } from "@/lib/position";
import type { ActionResult, TaskDTO } from "@/lib/types";
import type { Status } from "@/lib/constants";
import type { Prisma } from "@/generated/prisma/client";
import { createTaskSchema, moveTaskSchema, updateTaskSchema } from "./schema";
import { getWorkload as queryWorkload } from "@/lib/queries";


const fail = (error: string): ActionResult<never> => ({ ok: false, error });
const VIEW_ONLY = "You have view-only access in this workspace.";

function parseDue(d: string | null | undefined) {
    if (d === undefined) return undefined;
    return d ? new Date(`${d}T12:00:00.000Z`) : null;
}

async function ownTask(taskId: string, workspaceId: string) {
    return db.task.findFirst({
        where: { id: taskId, project: { workspaceId } },
        include: { project: { select: { id: true, key: true } } },
    });
}

async function memberIds(orgId: string | null, userId: string) {
    return new Set((await getMembers(orgId, userId)).map((m) => m.id));
}

async function appendPosition(projectId: string, status: Status) {
    const inColumn: { position: string }[] = await db.task.findMany({
        where: { projectId, status },
        select: { position: true },
    });
    return positionBetween(sortByPosition(inColumn).at(-1)?.position ?? null, null);
}

export async function createTask(input: unknown): Promise<ActionResult<TaskDTO>> {
    const ctx = await requireWorkspace();
    if (!can(ctx.role, "task.create")) return fail(VIEW_ONLY);
    const parsed = createTaskSchema.safeParse(input);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid task");
    const v = parsed.data;

    const project = await db.project.findFirst({
        where: { workspaceId: ctx.workspaceId, key: v.projectKey, archivedAt: null },
    });
    if (!project) return fail("Project not found");
    const ids = await memberIds(ctx.orgId, ctx.userId);
    for (const id of [v.assigneeId, v.reviewerId]) {
        if (id && !ids.has(id)) return fail("That person is not in this workspace");
    }
    if (v.assigneeId && !canSetAssignee(ctx.role, ctx.userId, null, v.assigneeId)) {
        return fail("Members can only assign tasks to themselves. Ask a project lead to assign others.");
    }

    const position = await appendPosition(project.id, v.status);

    const task = await db.$transaction(async (tx: Prisma.TransactionClient) => {
        const { taskCounter } = await tx.project.update({
            where: { id: project.id },
            data: { taskCounter: { increment: 1 } },
            select: { taskCounter: true },
        });
        const created = await tx.task.create({
            data: {
                projectId: project.id,
                number: taskCounter,
                title: v.title,
                description: v.description || null,
                status: v.status,
                priority: v.priority,
                dueDate: parseDue(v.dueDate) ?? null,
                position,
                createdById: ctx.userId,
                assigneeId: v.assigneeId ?? null,
                reviewerId: v.reviewerId ?? null,
            },
        });
        await recordActivity(tx, {
            workspaceId: ctx.workspaceId,
            projectId: project.id,
            taskId: created.id,
            actorId: ctx.userId,
            type: "TASK_CREATED",
            notify: [created.assigneeId],
            metadata: { key: `${project.key}-${created.number}`, title: created.title },
        });
        return created;
    });
    return { ok: true, data: toTaskDTO(task, project.key) };
}

export async function deleteTask(taskId: string): Promise<ActionResult<{ id: string }>> {
    const ctx = await requireWorkspace();
    const existing = await ownTask(taskId, ctx.workspaceId);
    if (!existing) return fail("Task not found");
    if (!can(ctx.role, "task.delete", { isOwner: existing.createdById === ctx.userId })) {
        return fail("Only a lead, an admin, or the person who created a task can delete it");
    }
    await db.$transaction(async (tx: Prisma.TransactionClient) => {
        await tx.task.delete({ where: { id: taskId } });
        await recordActivity(tx, {
            workspaceId: ctx.workspaceId,
            projectId: existing.projectId,
            taskId: null, // the task row is gone
            actorId: ctx.userId,
            type: "TASK_DELETED",
            metadata: { key: `${existing.project.key}-${existing.number}`, title: existing.title },
        });
    });
    return { ok: true, data: { id: taskId } };
}

export async function listTasks(projectKey: string): Promise<ActionResult<TaskDTO[]>> {
    const ctx = await requireWorkspace();
    const project = await db.project.findFirst({
        where: { workspaceId: ctx.workspaceId, key: projectKey, archivedAt: null },
    });
    if (!project) return fail("Project not found");
    const rows = await db.task.findMany({ where: { projectId: project.id } });
    return {
        ok: true,
        data: sortByPosition(rows.map((t: TaskRow) => toTaskDTO(t, project.key))),
    };
}

export async function moveTask(input: unknown): Promise<ActionResult<TaskDTO>> {
    const ctx = await requireWorkspace();
    if (!can(ctx.role, "task.move")) return fail(VIEW_ONLY);
    const parsed = moveTaskSchema.safeParse(input);
    if (!parsed.success) return fail("Invalid move");
    const v = parsed.data;

    const existing = await ownTask(v.id, ctx.workspaceId);
    if (!existing) return fail("Task not found");

    const key = `${existing.project.key}-${existing.number}`;
    const task = await db.$transaction(async (tx: Prisma.TransactionClient) => {
        const updated = await tx.task.update({
            where: { id: v.id },
            data: { status: v.status, position: v.position },
        });
        if (existing.status !== v.status) {
            const base = {
                workspaceId: ctx.workspaceId,
                projectId: existing.projectId,
                taskId: v.id,
                actorId: ctx.userId,
            };
            await recordActivity(tx, {
                ...base,
                type: "TASK_MOVED",
                notify: [updated.assigneeId, updated.createdById],
                metadata: { key, title: updated.title, from: existing.status, to: v.status },
            });
            if (v.status === "IN_REVIEW" && updated.reviewerId) {
                await recordActivity(tx, {
                    ...base,
                    type: "TASK_REVIEW_REQUESTED",
                    notify: [updated.reviewerId],
                    metadata: { key, title: updated.title, reviewerId: updated.reviewerId },
                });
            }
        }
        return updated;
    });
    return { ok: true, data: toTaskDTO(task, existing.project.key) };
}

export async function updateTask(input: unknown): Promise<ActionResult<TaskDTO>> {
    const ctx = await requireWorkspace();
    if (!can(ctx.role, "task.edit")) return fail(VIEW_ONLY);
    const parsed = updateTaskSchema.safeParse(input);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid update");
    const { id, ...v } = parsed.data;

    const existing = await ownTask(id, ctx.workspaceId);
    if (!existing) return fail("Task not found");

    const assigneeChanged = v.assigneeId !== undefined && v.assigneeId !== existing.assigneeId;
    const reviewerChanged = v.reviewerId !== undefined && v.reviewerId !== existing.reviewerId;
    const statusChanged = v.status !== undefined && v.status !== existing.status;

    if (assigneeChanged && !canSetAssignee(ctx.role, ctx.userId, existing.assigneeId, v.assigneeId ?? null)) {
        return fail("Members can only assign tasks to themselves. Ask a project lead to assign others.");
    }
    if (reviewerChanged && !canSetReviewer(ctx.role, ctx.userId, existing)) {
        return fail("Only a lead, or the task's owner or reporter, can choose a reviewer.");
    }
    if (assigneeChanged || reviewerChanged) {
        const ids = await memberIds(ctx.orgId, ctx.userId);
        for (const pid of [assigneeChanged ? v.assigneeId : null, reviewerChanged ? v.reviewerId : null]) {
            if (pid && !ids.has(pid)) return fail("That person is not in this workspace");
        }
    }

    const key = `${existing.project.key}-${existing.number}`;
    const newPosition = statusChanged ? await appendPosition(existing.projectId, v.status!) : undefined;

    const task = await db.$transaction(async (tx: Prisma.TransactionClient) => {
        const updated = await tx.task.update({
            where: { id },
            data: {
                ...(v.title !== undefined && { title: v.title }),
                ...(v.description !== undefined && { description: v.description || null }),
                ...(v.status !== undefined && { status: v.status }),
                ...(newPosition !== undefined && { position: newPosition }),
                ...(v.priority !== undefined && { priority: v.priority }),
                ...(v.assigneeId !== undefined && { assigneeId: v.assigneeId }),
                ...(v.reviewerId !== undefined && { reviewerId: v.reviewerId }),
                ...(v.dueDate !== undefined && { dueDate: parseDue(v.dueDate) }),
            },
        });
        const base = {
            workspaceId: ctx.workspaceId,
            projectId: existing.projectId,
            taskId: id,
            actorId: ctx.userId,
        };

        if (assigneeChanged) {
            await recordActivity(tx, {
                ...base,
                type: "TASK_ASSIGNED",
                notify: [updated.assigneeId],
                metadata: { key, title: updated.title, assigneeId: updated.assigneeId },
            });
        }
        if (statusChanged) {
            await recordActivity(tx, {
                ...base,
                type: "TASK_MOVED",
                notify: [updated.assigneeId, updated.createdById],
                metadata: { key, title: updated.title, from: existing.status, to: updated.status },
            });
        }
        const reviewNeeded =
            !!updated.reviewerId && updated.status === "IN_REVIEW" && (statusChanged || reviewerChanged);
        if (reviewNeeded) {
            await recordActivity(tx, {
                ...base,
                type: "TASK_REVIEW_REQUESTED",
                notify: [updated.reviewerId],
                metadata: { key, title: updated.title, reviewerId: updated.reviewerId },
            });
        }
        if (!assigneeChanged && !statusChanged && !reviewerChanged) {
            await recordActivity(tx, {
                ...base,
                type: "TASK_UPDATED",
                notify: [updated.assigneeId],
                metadata: { key, title: updated.title },
            });
        }
        return updated;
    });
    return { ok: true, data: toTaskDTO(task, existing.project.key) };
}

export async function getWorkload(): Promise<ActionResult<Record<string, number>>> {
    const ctx = await requireWorkspace();
    return { ok: true, data: await queryWorkload(ctx.workspaceId) };
}