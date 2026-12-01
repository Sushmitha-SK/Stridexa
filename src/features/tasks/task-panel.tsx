"use client";

import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { PRIORITIES, PRIORITY_LABEL, STATUSES, STATUS_LABEL } from "@/lib/constants";
import { canSetReviewer, type Role } from "@/lib/permissions";
import type { Member, TaskDTO } from "@/lib/types";
import { workloadOption, workloadWarning } from "@/lib/workload";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Timeline } from "@/features/activity/timeline";
import { LabelsSection } from "@/features/labels/labels-section";
import { unwrap } from "@/lib/unwrap";
import type { LabelDTO } from "@/lib/types";
import { CommentsSection } from "./comments-section";
import { getTaskDetail } from "./actions";
import { taskPath } from "@/lib/share";
import { toast } from "sonner";

type Props = {
    task: TaskDTO | undefined;
    members: Member[];
    assignable: Member[];
    workload: Record<string, number>;
    labels: LabelDTO[];
    role: Role;
    currentUserId: string;
    canDelete: boolean;
    onClose: () => void;
    onUpdate: (id: string, patch: Record<string, unknown>) => void;
    onDelete: (id: string) => void;
    onLabels: (taskId: string, labelIds: string[]) => void;
};

export function TaskPanel(props: Props) {
    return (
        <Modal open={!!props.task} onClose={props.onClose} title="Task details" side>
            {props.task && <PanelBody key={props.task.id} {...props} task={props.task} />}
        </Modal>
    );
}


function PanelBody({
    task,
    members,
    assignable,
    workload,
    labels,
    role,
    currentUserId,
    canDelete,
    onClose,
    onUpdate,
    onDelete,
    onLabels,
}: Props & { task: TaskDTO }) {
    const qc = useQueryClient();
    const detailKey = ["task-detail", task.id];
    const detail = useQuery({ queryKey: detailKey, queryFn: () => unwrap(getTaskDetail(task.id)) });

    const memberById = new Map(members.map((m) => [m.id, m]));
    const readOnly = role === "viewer";
    const moderator = role === "admin" || role === "lead";

    const current = task.assigneeId ? memberById.get(task.assigneeId) : undefined;
    const assigneeOptions = [
        ...assignable,
        ...(current && !assignable.some((m) => m.id === current.id) ? [current] : []),
    ];
    const warning = current ? workloadWarning(current.name, workload[current.id] ?? 0) : null;
    const mayChooseReviewer = canSetReviewer(role, currentUserId, task);

    function copyLink() {
        const url = `${window.location.origin}${taskPath(window.location.pathname, task.number)}`;
        navigator.clipboard
            .writeText(url)
            .then(() => toast.success("Link copied"))
            .catch(() => toast.error("Couldn't copy the link"));
    }

    return (
        <div className="flex h-full flex-col gap-5 overflow-y-auto p-5">
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">{task.key}</span>
                <div className="flex gap-1">
                    <Button variant="ghost" onClick={copyLink}>
                        Copy link
                    </Button>
                    <Button variant="ghost" onClick={onClose}>
                        Close
                    </Button>
                </div>
            </div>

            {readOnly && (
                <p role="status" className="rounded-lg bg-accent-soft p-3 text-sm">
                    You have view-only access, so you can read this task but not change it.
                </p>
            )}

            <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-5 border-0 p-0">
                <Label>
                    Title
                    <Input
                        defaultValue={task.title}
                        maxLength={200}
                        onBlur={(e) => {
                            const v = e.target.value.trim();
                            if (!v) e.target.value = task.title;
                            else if (v !== task.title) onUpdate(task.id, { title: v });
                        }}
                    />
                </Label>

                <Label>
                    Description
                    <Textarea
                        rows={4}
                        defaultValue={task.description ?? ""}
                        onBlur={(e) => {
                            const v = e.target.value.trim();
                            if (v !== (task.description ?? "")) onUpdate(task.id, { description: v || null });
                        }}
                    />
                </Label>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Label>
                        Status
                        <Select value={task.status} onChange={(e) => onUpdate(task.id, { status: e.target.value })}>
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {STATUS_LABEL[s]}
                                </option>
                            ))}
                        </Select>
                    </Label>
                    <Label>
                        Priority
                        <Select value={task.priority} onChange={(e) => onUpdate(task.id, { priority: e.target.value })}>
                            {PRIORITIES.map((p) => (
                                <option key={p} value={p}>
                                    {PRIORITY_LABEL[p]}
                                </option>
                            ))}
                        </Select>
                    </Label>
                    <Label>
                        Assignee (owner)
                        <Select
                            value={task.assigneeId ?? ""}
                            onChange={(e) => onUpdate(task.id, { assigneeId: e.target.value || null })}
                        >
                            <option value="">Unassigned</option>
                            {assigneeOptions.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {workloadOption(m.name, workload[m.id] ?? 0)}
                                </option>
                            ))}
                        </Select>
                    </Label>
                    <Label>
                        Reviewer
                        <Select
                            value={task.reviewerId ?? ""}
                            disabled={!mayChooseReviewer}
                            onChange={(e) => onUpdate(task.id, { reviewerId: e.target.value || null })}
                        >
                            <option value="">No reviewer</option>
                            {members.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.name}
                                </option>
                            ))}
                        </Select>
                    </Label>
                    <Label>
                        Due date
                        <Input
                            type="date"
                            defaultValue={task.dueDate ? task.dueDate.slice(0, 10) : ""}
                            onChange={(e) => onUpdate(task.id, { dueDate: e.target.value || null })}
                        />
                    </Label>
                    <div className="flex items-end">
                        {task.assigneeId !== currentUserId && assignable.some((m) => m.id === currentUserId) && (
                            <Button onClick={() => onUpdate(task.id, { assigneeId: currentUserId })}>Assign to me</Button>
                        )}
                    </div>
                </div>

                {warning && (
                    <p
                        role="status"
                        className="rounded-lg bg-amber-100 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                    >
                        {warning}
                    </p>
                )}
                {!moderator && (
                    <p className="text-xs text-muted">
                        Members can take a task for themselves. A project lead assigns work to other people.
                    </p>
                )}
                <LabelsSection task={task} labels={labels} onLabels={onLabels} />
            </fieldset>

            <CommentsSection
                taskId={task.id}
                comments={detail.data?.comments}
                members={members}
                role={role}
                currentUserId={currentUserId}
                onChanged={() => qc.invalidateQueries({ queryKey: detailKey })}
            />

            <section aria-label="Activity" className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold">Activity</h3>
                <Timeline items={detail.data?.activity ?? []} members={members} />
            </section>

            {canDelete && (
                <Button
                    variant="danger"
                    className="mt-auto self-start"
                    onClick={() => {
                        if (confirm(`Delete ${task.key}? This can't be undone.`)) onDelete(task.id);
                    }}
                >
                    Delete task
                </Button>
            )}
        </div>
    );
}