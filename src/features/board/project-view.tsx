"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { archiveProject } from "@/features/projects/actions";
import {
    createTask,
    deleteTask,
    getWorkload,
    listTasks,
    moveTask,
    updateTask,
} from "@/features/tasks/actions";
import { NewTaskDialog } from "@/features/tasks/new-task-dialog";
import { TaskPanel } from "@/features/tasks/task-panel";
import { PRIORITIES, PRIORITY_LABEL, STATUS_LABEL, type Priority } from "@/lib/constants";
import { filterTasks } from "@/lib/filter";
import { assignableMembers, can, type Role } from "@/lib/permissions";
import type { Member, TaskDTO, LabelDTO } from "@/lib/types";
import { unwrap } from "@/lib/unwrap";
import { cn } from "@/lib/utils";
import { useUI } from "@/stores/ui.store";
import { Board, type MoveInput } from "./board";
import { ListView } from "./list-view";
import { listLabels, setTaskLabels } from "@/features/labels/actions";
import { taskRows, toCSV } from "@/lib/csv";
import { CalendarView } from "./calender-view";
import { taskPath } from "@/lib/share";

function isTyping(t: EventTarget | null) {
    const el = t as HTMLElement | null;
    return !!el && (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.isContentEditable);
}

export function ProjectView({
    projectKey,
    projectName,
    currentUserId,
    role,
    members,
    initialTasks,
    initialWorkload,
    initialLabels,
    initialTaskId
}: {
    projectKey: string;
    projectName: string;
    currentUserId: string;
    role: Role;
    members: Member[];
    initialTasks: TaskDTO[];
    initialWorkload: Record<string, number>;
    initialLabels: LabelDTO[];
    initialTaskId: string | null;
}) {
    const qc = useQueryClient();
    const router = useRouter();
    const key = useMemo(() => ["tasks", projectKey], [projectKey]);
    const ui = useUI();
    const searchRef = useRef<HTMLInputElement>(null);
    const readOnly = role === "viewer";

    const { data: tasks = initialTasks } = useQuery({
        queryKey: key,
        queryFn: () => unwrap(listTasks(projectKey)),
        initialData: initialTasks,
        refetchInterval: 8_000,
    });
    const { data: workload = initialWorkload } = useQuery({
        queryKey: ["workload"],
        queryFn: () => unwrap(getWorkload()),
        initialData: initialWorkload,
        refetchInterval: 30_000,
    });

    const { data: labels = initialLabels } = useQuery({
        queryKey: ["labels"],
        queryFn: () => unwrap(listLabels()),
        initialData: initialLabels,
    });

    const refreshWorkload = () => qc.invalidateQueries({ queryKey: ["workload"] });

    useEffect(() => {
        useUI.getState().resetFilters();
        useUI.getState().selectTask(initialTaskId);
    }, [projectKey, initialTaskId]);

    const visible = useMemo(
        () =>
            filterTasks(tasks, {
                search: ui.search,
                priority: ui.priority,
                assignee: ui.assignee,
                label: ui.label,
            }),
        [tasks, ui.search, ui.priority, ui.assignee, ui.label],
    );
    const filtered = visible.length !== tasks.length;
    const done = tasks.filter((t) => t.status === "DONE").length;
    const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const triage = tasks.filter((t) => !t.assigneeId && t.status !== "DONE").length;
    const selected = tasks.find((t) => t.id === ui.selectedTaskId);

    const selectedNumber = selected?.number ?? null;
    useEffect(() => {
        window.history.replaceState(null, "", taskPath(window.location.pathname, selectedNumber));
    }, [selectedNumber]);

    const assignable = useMemo(
        () => assignableMembers(role, currentUserId, members),
        [role, currentUserId, members],
    );

    // ---- optimistic helpers ----
    function patchCache(id: string, patch: Partial<TaskDTO>) {
        qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData<TaskDTO[]>(key);
        qc.setQueryData<TaskDTO[]>(key, (old) => old?.map((t) => (t.id === id ? { ...t, ...patch } : t)));
        return prev;
    }

    const move = useMutation({
        mutationFn: (v: MoveInput) => unwrap(moveTask(v)),
        onSettled: () => qc.invalidateQueries({ queryKey: key }),
    });

    function handleMove(v: MoveInput, opts: { silent?: boolean } = {}) {
        const original = tasks.find((t) => t.id === v.id);
        const prev = patchCache(v.id, { status: v.status, position: v.position });
        move.mutate(v, {
            onSuccess: () => {
                refreshWorkload();
                // Only offer undo when the column changed (not for in-column reordering)
                if (!opts.silent && original && original.status !== v.status) {
                    toast(`Moved ${original.key} to ${STATUS_LABEL[v.status]}`, {
                        action: {
                            label: "Undo",
                            onClick: () =>
                                handleMove(
                                    { id: v.id, status: original.status, position: original.position },
                                    { silent: true },
                                ),
                        },
                    });
                }
            },
            onError: (e: Error) => {
                qc.setQueryData(key, prev);
                toast.error(`Couldn't move the task, so it was put back. ${e.message}`);
            },
        });
    }

    const update = useMutation({
        mutationFn: (v: { id: string } & Record<string, unknown>) => unwrap(updateTask(v)),
        onSettled: () => {
            qc.invalidateQueries({ queryKey: key });
            refreshWorkload();
        },
    });

    function handleUpdate(id: string, patch: Record<string, unknown>) {
        const optimistic: Partial<TaskDTO> = {};
        for (const [k, v] of Object.entries(patch)) {
            if (k === "dueDate") optimistic.dueDate = v ? `${v}T12:00:00.000Z` : null;
            else (optimistic as Record<string, unknown>)[k] = v;
        }
        const prev = patchCache(id, optimistic);
        update.mutate(
            { id, ...patch },
            {
                onError: (e: Error) => {
                    qc.setQueryData(key, prev);
                    toast.error(e.message);
                },
            },
        );
    }

    const create = useMutation({
        mutationFn: (v: Record<string, unknown>) => unwrap(createTask({ projectKey, ...v })),
        onSuccess: (t) => {
            toast.success(`Created ${t.key}`);
            ui.setNewTaskOpen(false);
            qc.invalidateQueries({ queryKey: key });
            refreshWorkload();
        },
        onError: (e: Error) => toast.error(e.message),
    });

    const setLabels = useMutation({
        mutationFn: (v: { taskId: string; labelIds: string[] }) => unwrap(setTaskLabels(v)),
        onSettled: () => qc.invalidateQueries({ queryKey: key }),
    });

    function handleLabels(taskId: string, labelIds: string[]) {
        const prev = patchCache(taskId, { labelIds });
        setLabels.mutate(
            { taskId, labelIds },
            {
                onError: (e: Error) => {
                    qc.setQueryData(key, prev);
                    toast.error(e.message);
                },
            },
        );
    }

    const remove = useMutation({
        mutationFn: (id: string) => unwrap(deleteTask(id)),
        onSuccess: () => {
            toast.success("Task deleted");
            ui.selectTask(null);
            qc.invalidateQueries({ queryKey: key });
            refreshWorkload();
        },
        onError: (e: Error) => toast.error(e.message),
    });

    const archive = useMutation({
        mutationFn: () => unwrap(archiveProject(projectKey)),
        onSuccess: () => {
            toast.success(`${projectName} archived`);
            router.push("/projects");
            router.refresh();
        },
        onError: (e: Error) => toast.error(e.message),
    });

    function exportCsv() {
        const names = new Map(members.map((m) => [m.id, m.name]));
        const csv = toCSV(taskRows(visible, (id) => (id ? (names.get(id) ?? "") : ""), labels));
        const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = `${projectKey}-tasks.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    useEffect(() => {
        let gPending = false;
        let timer: ReturnType<typeof setTimeout>;
        const onKey = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
            const k = e.key.toLowerCase();
            if (gPending) {
                gPending = false;
                if (k === "b") useUI.getState().setView("board");
                if (k === "l") useUI.getState().setView("list");
                if (k === "k") useUI.getState().setView("calendar");
                return;
            }
            if (k === "c" && !readOnly) {
                e.preventDefault();
                useUI.getState().setNewTaskOpen(true);
            } else if (k === "/") {
                e.preventDefault();
                searchRef.current?.focus();
            } else if (k === "g") {
                gPending = true;
                clearTimeout(timer);
                timer = setTimeout(() => (gPending = false), 1200);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            clearTimeout(timer);
        };
    }, [readOnly]);

    const tab = (v: "board" | "list" | "calendar", label: string) => (
        <button
            type="button"
            aria-pressed={ui.view === v}
            onClick={() => ui.setView(v)}
            className={cn(
                "min-h-11 rounded-lg px-3 text-sm",
                ui.view === v ? "bg-accent-soft font-semibold text-ink" : "text-muted hover:bg-accent-soft hover:text-ink",
            )}
        >
            {label}
        </button>
    );

    return (
        <main className="flex flex-col gap-5 p-4 md:p-8">
            <header className="flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-semibold">{projectName}</h1>
                <span className="text-sm text-muted">{projectKey}</span>
                {readOnly && (
                    <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold">View only</span>
                )}
                <div className="ml-auto flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-muted">
                        <span>{percent}% complete</span>
                        <div
                            role="progressbar"
                            aria-label="Project progress"
                            aria-valuenow={percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-1.5 w-32 rounded-full bg-line"
                        >
                            <div className="h-1.5 rounded-full bg-accent" style={{ width: `${percent}%` }} />
                        </div>
                    </div>
                    {can(role, "project.archive") && (
                        <Button
                            variant="danger"
                            disabled={archive.isPending}
                            onClick={() => {
                                if (confirm(`Archive ${projectName}? It will disappear from the project list.`))
                                    archive.mutate();
                            }}
                        >
                            Archive
                        </Button>
                    )}
                    {!readOnly && (
                        <Button variant="primary" onClick={() => ui.setNewTaskOpen(true)}>
                            New task <kbd className="rounded border border-white/40 px-1 text-xs">C</kbd>
                        </Button>
                    )}
                </div>
            </header>

            <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="View and filters">
                <div className="flex gap-1">
                    {tab("board", "Board")}
                    {tab("list", "List")}
                    {tab("calendar", "Calendar")}
                </div>
                <Input
                    ref={searchRef}
                    type="search"
                    value={ui.search}
                    onChange={(e) => ui.setSearch(e.target.value)}
                    placeholder="Search tasks  ( / )"
                    aria-label="Search tasks"
                    className="max-w-56"
                />
                <Select
                    aria-label="Filter by priority"
                    value={ui.priority}
                    onChange={(e) => ui.setPriority(e.target.value as Priority | "ALL")}
                    className="w-auto"
                >
                    <option value="ALL">All priorities</option>
                    {PRIORITIES.filter((p) => p !== "NONE").map((p) => (
                        <option key={p} value={p}>
                            {PRIORITY_LABEL[p]}
                        </option>
                    ))}
                </Select>
                <Select
                    aria-label="Filter by assignee"
                    value={ui.assignee}
                    onChange={(e) => ui.setAssignee(e.target.value)}
                    className="w-auto"
                >
                    <option value="ALL">Everyone</option>
                    <option value="NONE">Unassigned</option>
                    {members.map((m) => (
                        <option key={m.id} value={m.id}>
                            {m.id === currentUserId ? `${m.name} (you)` : m.name}
                        </option>
                    ))}
                </Select>
                {labels.length > 0 && (
                    <Select aria-label="Filter by label" value={ui.label} onChange={(e) => ui.setLabel(e.target.value)} className="w-auto">
                        <option value="ALL">All labels</option>
                        {labels.map((l) => (
                            <option key={l.id} value={l.id}>
                                {l.name}
                            </option>
                        ))}
                    </Select>
                )}
                <Button
                    aria-pressed={ui.assignee === "NONE"}
                    onClick={() => ui.setAssignee(ui.assignee === "NONE" ? "ALL" : "NONE")}
                    className={cn(ui.assignee === "NONE" && "border-accent bg-accent-soft font-semibold")}
                >
                    Needs triage ({triage})
                </Button>
                {(filtered || ui.search) && (
                    <Button variant="ghost" onClick={ui.resetFilters}>
                        Clear filters
                    </Button>
                )}
                <Button variant="ghost" className="ml-auto" onClick={exportCsv} disabled={visible.length === 0}>
                    Export CSV
                </Button>
                <span className="sr-only" aria-live="polite">
                    Showing {visible.length} of {tasks.length} tasks
                </span>
            </div>

            {tasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-muted">
                    {readOnly ? (
                        "No tasks yet."
                    ) : (
                        <>
                            No tasks yet. Press <kbd className="rounded border border-line px-1">C</kbd> or choose
                            “New task” to add the first one.
                        </>
                    )}
                </div>
            ) : ui.view === "board" ? (
                <Board
                    allTasks={tasks}
                    visibleTasks={visible}
                    members={members}
                    readOnly={readOnly}
                    canTake={!readOnly}
                    onMove={handleMove}
                    onAssignMe={(id) => handleUpdate(id, { assigneeId: currentUserId })}
                    labels={labels}
                />
            ) : ui.view === "list" ? (
                <ListView tasks={visible} members={members} />
            ) : (
                <CalendarView tasks={visible} />
            )}

            <NewTaskDialog
                open={ui.newTaskOpen && !readOnly}
                onClose={() => ui.setNewTaskOpen(false)}
                assignable={assignable}
                workload={workload}
                pending={create.isPending}
                onCreate={(v) => create.mutate(v)}
            />
            <TaskPanel
                task={selected}
                members={members}
                assignable={assignable}
                workload={workload}
                role={role}
                currentUserId={currentUserId}
                canDelete={can(role, "task.delete", { isOwner: selected?.createdById === currentUserId })}
                onClose={() => ui.selectTask(null)}
                onUpdate={handleUpdate}
                onDelete={(id) => remove.mutate(id)}
                labels={labels}
                onLabels={handleLabels}
            />
        </main>
    );
}