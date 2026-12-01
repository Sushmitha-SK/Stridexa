/**
 * CSV export. Cells starting with = + - @ are prefixed with an apostrophe so a
 * spreadsheet never runs user text as a formula (CSV injection).
 */
export function csvCell(value: string): string {
    let s = value;
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
    return s;
}

export function toCSV(rows: string[][]): string {
    return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}

import type { LabelDTO, TaskDTO } from "./types";

export const TASK_CSV_HEADER = [
    "Key",
    "Title",
    "Status",
    "Priority",
    "Assignee",
    "Reviewer",
    "Labels",
    "Due date",
    "Created",
];

export function taskRows(
    tasks: TaskDTO[],
    nameOf: (id: string | null) => string,
    labels: LabelDTO[],
): string[][] {
    const labelName = new Map(labels.map((l) => [l.id, l.name]));
    return [
        TASK_CSV_HEADER,
        ...tasks.map((t) => [
            t.key,
            t.title,
            t.status,
            t.priority,
            nameOf(t.assigneeId),
            nameOf(t.reviewerId),
            t.labelIds.map((id) => labelName.get(id) ?? "").filter(Boolean).join("; "),
            t.dueDate ? t.dueDate.slice(0, 10) : "",
            t.createdAt.slice(0, 10),
        ]),
    ];
}