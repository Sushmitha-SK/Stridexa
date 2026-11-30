import type { Prisma } from "@/generated/prisma/client";
import type { ActivityDTO } from "./types";
import { STATUS_LABEL, type ActivityTypeName, type Status } from "./constants";

type Tx = Prisma.TransactionClient;

export async function recordActivity(
    tx: Tx,
    input: {
        workspaceId: string;
        projectId: string | null;
        taskId: string | null;
        actorId: string;
        type: ActivityTypeName;
        metadata: Record<string, unknown>;
        notify?: (string | null | undefined)[];
    },
) {
    const { notify = [], ...data } = input;
    const activity = await tx.activity.create({
        data: { ...data, metadata: data.metadata as Prisma.InputJsonValue },
    });
    // De-duplicate, drop empties, and never notify people about their own actions.
    const recipients = [...new Set(notify)].filter(
        (id): id is string => !!id && id !== input.actorId,
    );
    if (recipients.length) {
        await tx.notification.createMany({
            data: recipients.map((userId) => ({ userId, activityId: activity.id })),
        });
    }
    return activity;
}

export function describeActivity(a: ActivityDTO, nameOf: (id: string) => string) {
    const who = nameOf(a.actorId);
    const m = a.metadata ?? {};
    const ref = `${m.key ?? ""} ${m.title ?? ""}`.trim();
    switch (a.type) {
        case "TASK_CREATED":
            return `${who} created ${ref}`;
        case "TASK_MOVED":
            return `${who} moved ${m.key} to ${STATUS_LABEL[m.to as Status] ?? m.to}`;
        case "TASK_ASSIGNED":
            if (!m.assigneeId) return `${who} unassigned ${m.key}`;
            if (m.assigneeId === a.actorId) return `${who} took ${m.key}`;
            return `${who} assigned ${m.key} to ${nameOf(String(m.assigneeId))}`;
        case "TASK_REVIEW_REQUESTED":
            return `${who} requested a review of ${m.key} from ${nameOf(String(m.reviewerId))}`;
        case "TASK_UPDATED":
            return `${who} updated ${ref}`;
        case "TASK_DELETED":
            return `${who} deleted ${ref}`;
        case "COMMENT_ADDED":
            return `${who} commented on ${ref}`;
        case "PROJECT_ARCHIVED":
            return `${who} archived project ${m.name ?? ""}`;
        case "PROJECT_CREATED":
            return `${who} created project ${m.name ?? ""}`;
        default:
            return `${who} made a change`;
    }
}