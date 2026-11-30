"use server";

import { revalidatePath } from "next/cache";
import { requireWorkspace } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordActivity } from "@/lib/activity";
import { can } from "@/lib/permissions";
import type { ActionResult } from "@/lib/types";
import type { Prisma } from "@/generated/prisma/client";
import { createProjectSchema } from "./schema";

export async function createProject(input: unknown): Promise<ActionResult<{ key: string }>> {
    const ctx = await requireWorkspace();
    if (!can(ctx.role, "project.create")) {
        return { ok: false, error: "Only admins and project leads can create projects" };
    }
    const parsed = createProjectSchema.safeParse(input);
    if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project" };
    }
    const v = parsed.data;

    const taken = await db.project.findFirst({
        where: { workspaceId: ctx.workspaceId, key: v.key },
    });
    if (taken) return { ok: false, error: `The key ${v.key} is already used in this workspace` };

    await db.$transaction(async (tx: Prisma.TransactionClient) => {
        const project = await tx.project.create({
            data: {
                workspaceId: ctx.workspaceId,
                name: v.name,
                key: v.key,
                description: v.description || null,
                createdById: ctx.userId,
            },
        });
        await recordActivity(tx, {
            workspaceId: ctx.workspaceId,
            projectId: project.id,
            taskId: null,
            actorId: ctx.userId,
            type: "PROJECT_CREATED",
            metadata: { name: project.name, key: project.key },
        });
    });
    revalidatePath("/", "layout");
    return { ok: true, data: { key: v.key } };
}

export async function archiveProject(key: string): Promise<ActionResult<null>> {
    const ctx = await requireWorkspace();
    if (!can(ctx.role, "project.archive")) {
        return { ok: false, error: "Only workspace admins can archive projects" };
    }
    const project = await db.project.findFirst({
        where: { workspaceId: ctx.workspaceId, key, archivedAt: null },
    });
    if (!project) return { ok: false, error: "Project not found" };

    await db.$transaction(async (tx: Prisma.TransactionClient) => {
        await tx.project.update({ where: { id: project.id }, data: { archivedAt: new Date() } });
        await recordActivity(tx, {
            workspaceId: ctx.workspaceId,
            projectId: project.id,
            taskId: null,
            actorId: ctx.userId,
            type: "PROJECT_ARCHIVED",
            metadata: { name: project.name, key: project.key },
        });
    });
    revalidatePath("/", "layout");
    return { ok: true, data: null };
}