"use server";

import { requireWorkspace } from "@/lib/auth";
import { db } from "@/lib/db";
import { toLabelDTO } from "@/lib/mappers";
import { can } from "@/lib/permissions";
import type { ActionResult, LabelDTO } from "@/lib/types";
import type { Prisma } from "@/generated/prisma/client";
import { createLabelSchema, setLabelsSchema } from "./schema";

export async function listLabels(): Promise<ActionResult<LabelDTO[]>> {
    const ctx = await requireWorkspace();
    const rows = await db.label.findMany({
        where: { workspaceId: ctx.workspaceId },
        orderBy: { name: "asc" },
    });
    return { ok: true, data: rows.map(toLabelDTO) };
}

export async function createLabel(input: unknown): Promise<ActionResult<LabelDTO>> {
    const ctx = await requireWorkspace();
    if (!can(ctx.role, "label.create")) return { ok: false, error: "You have view-only access." };
    const parsed = createLabelSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid label" };

    const taken = await db.label.findFirst({
        where: { workspaceId: ctx.workspaceId, name: parsed.data.name },
    });
    if (taken) return { ok: false, error: "A label with that name already exists" };

    const label = await db.label.create({ data: { workspaceId: ctx.workspaceId, ...parsed.data } });
    return { ok: true, data: toLabelDTO(label) };
}

/** Replaces the full set of labels on a task. Only labels from the same workspace are accepted. */
export async function setTaskLabels(input: unknown): Promise<ActionResult<{ labelIds: string[] }>> {
    const ctx = await requireWorkspace();
    if (!can(ctx.role, "task.edit")) return { ok: false, error: "You have view-only access." };
    const parsed = setLabelsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Invalid labels" };
    const { taskId, labelIds } = parsed.data;

    const task = await db.task.findFirst({
        where: { id: taskId, project: { workspaceId: ctx.workspaceId } },
        select: { id: true },
    });
    if (!task) return { ok: false, error: "Task not found" };

    // Ignore any id that isn't a label of THIS workspace
    const valid: { id: string }[] = await db.label.findMany({
        where: { id: { in: labelIds }, workspaceId: ctx.workspaceId },
        select: { id: true },
    });
    const ids = valid.map((l) => l.id);

    await db.$transaction(async (tx: Prisma.TransactionClient) => {
        await tx.taskLabel.deleteMany({ where: { taskId } });
        if (ids.length) {
            await tx.taskLabel.createMany({ data: ids.map((labelId) => ({ taskId, labelId })) });
        }
    });
    return { ok: true, data: { labelIds: ids } };
}