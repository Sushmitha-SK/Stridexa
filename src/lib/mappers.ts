import type { ActivityDTO, TaskDTO } from "./types";
import type { Priority, Status } from "./constants";

export type TaskRow = {
    id: string;
    projectId: string;
    number: number;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    position: string;
    assigneeId: string | null;
    createdById: string;
    reviewerId: string | null;
    dueDate: Date | null;
    createdAt: Date;
};

export function toTaskDTO(t: TaskRow, projectKey: string): TaskDTO {
    return {
        id: t.id,
        projectId: t.projectId,
        number: t.number,
        key: `${projectKey}-${t.number}`,
        title: t.title,
        description: t.description,
        status: t.status as Status,
        priority: t.priority as Priority,
        position: t.position,
        assigneeId: t.assigneeId,
        createdById: t.createdById,
        reviewerId: t.reviewerId,
        dueDate: t.dueDate ? t.dueDate.toISOString() : null,
        createdAt: t.createdAt.toISOString(),
    };
}

export function toActivityDTO(a: {
    id: string;
    type: string;
    actorId: string;
    createdAt: Date;
    metadata: unknown;
}): ActivityDTO {
    return {
        id: a.id,
        type: a.type,
        actorId: a.actorId,
        createdAt: a.createdAt.toISOString(),
        metadata: (a.metadata as Record<string, unknown> | null) ?? null,
    };
}