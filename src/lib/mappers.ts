import type { ActivityDTO, CommentDTO, LabelDTO, TaskDTO } from "./types";
import type { LabelColor, Priority, Status } from "./constants";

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
    labels?: { labelId: string }[];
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
        labelIds: (t.labels ?? []).map((l) => l.labelId),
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

export function toCommentDTO(c: {
    id: string;
    authorId: string;
    body: string;
    editedAt: Date | null;
    createdAt: Date;
}): CommentDTO {
    return {
        id: c.id,
        authorId: c.authorId,
        body: c.body,
        editedAt: c.editedAt ? c.editedAt.toISOString() : null,
        createdAt: c.createdAt.toISOString(),
    };
}

export function toLabelDTO(l: { id: string; name: string; color: string }): LabelDTO {
    return { id: l.id, name: l.name, color: l.color as LabelColor };
}