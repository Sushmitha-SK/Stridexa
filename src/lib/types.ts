import { LabelColor, Priority, Status } from "./constants";

export type Member = { id: string; name: string; imageUrl: string };

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type TaskDTO = {
    id: string;
    projectId: string;
    number: number;
    key: string;
    title: string;
    description: string | null;
    status: Status;
    priority: Priority;
    position: string;
    assigneeId: string | null;
    reviewerId: string | null;
    labelIds: string[];
    createdById: string;
    dueDate: string | null;
    createdAt: string;
};

export type ActivityDTO = {
    id: string;
    type: string;
    actorId: string;
    createdAt: string;
    metadata: Record<string, unknown> | null;
};

export type CommentDTO = {
    id: string;
    authorId: string;
    body: string;
    createdAt: string;
    editedAt: string | null;
};

export type LabelDTO = { id: string; name: string; color: LabelColor };