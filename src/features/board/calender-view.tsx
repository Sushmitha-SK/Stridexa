"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dueKey, localDayKey, monthGrid, monthLabel } from "@/lib/calendar";
import type { TaskDTO } from "@/lib/types";
import { cn, isOverdue } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useUI } from "@/stores/ui.store";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarView({ tasks }: { tasks: TaskDTO[] }) {
    const selectTask = useUI((s) => s.selectTask);
    const [cursor, setCursor] = useState(() => {
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth(), today: localDayKey(now) };
    });

    const grid = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor.year, cursor.month]);
    const byDay = useMemo(() => {
        const map = new Map<string, TaskDTO[]>();
        for (const t of tasks) {
            const k = dueKey(t.dueDate);
            if (k) map.set(k, [...(map.get(k) ?? []), t]);
        }
        return map;
    }, [tasks]);
    const noDate = tasks.filter((t) => !t.dueDate && t.status !== "DONE").length;

    const shift = (delta: number) =>
        setCursor((c) => {
            const d = new Date(Date.UTC(c.year, c.month + delta, 1));
            return { ...c, year: d.getUTCFullYear(), month: d.getUTCMonth() };
        });

    const weeks = Array.from({ length: 6 }, (_, i) => grid.slice(i * 7, i * 7 + 7));

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={() => shift(-1)} aria-label="Previous month">
                    <ChevronLeft size={18} aria-hidden />
                </Button>
                <h2 className="min-w-40 text-center text-base font-semibold">
                    {monthLabel(cursor.year, cursor.month)}
                </h2>
                <Button variant="ghost" onClick={() => shift(1)} aria-label="Next month">
                    <ChevronRight size={18} aria-hidden />
                </Button>
                {noDate > 0 && (
                    <span className="ml-auto text-sm text-muted">{noDate} open tasks have no due date</span>
                )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
                <table className="w-full min-w-160 table-fixed border-collapse text-sm">
                    <caption className="sr-only">
                        Tasks by due date for {monthLabel(cursor.year, cursor.month)}
                    </caption>
                    <thead>
                        <tr className="border-b border-line">
                            {DAYS.map((d) => (
                                <th key={d} scope="col" className="p-2 text-left text-xs font-semibold text-muted">
                                    {d}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {weeks.map((week, i) => (
                            <tr key={i} className="border-b border-line last:border-0">
                                {week.map((cell) => {
                                    const items = byDay.get(cell.date) ?? [];
                                    const isToday = cell.date === cursor.today;
                                    return (
                                        <td
                                            key={cell.date}
                                            className={cn(
                                                "h-28 border-l border-line p-1.5 align-top first:border-l-0",
                                                !cell.inMonth && "bg-bg/60",
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    "mb-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs",
                                                    isToday
                                                        ? "bg-accent font-semibold text-accent-ink"
                                                        : cell.inMonth
                                                            ? "text-ink"
                                                            : "text-muted",
                                                )}
                                            >
                                                {Number(cell.date.slice(8))}
                                            </span>
                                            <ul className="flex flex-col gap-1">
                                                {items.slice(0, 3).map((t) => (
                                                    <li key={t.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => selectTask(t.id)}
                                                            className={cn(
                                                                "w-full truncate rounded px-1.5 py-1 text-left text-xs hover:underline",
                                                                isOverdue(t.dueDate, t.status)
                                                                    ? "bg-red-100 font-semibold text-red-800 dark:bg-red-950 dark:text-red-200"
                                                                    : t.status === "DONE"
                                                                        ? "bg-accent-soft text-ink/70 line-through"
                                                                        : "bg-accent-soft",
                                                            )}
                                                        >
                                                            {isOverdue(t.dueDate, t.status) && <span className="sr-only">Overdue: </span>}
                                                            {t.key} {t.title}
                                                        </button>
                                                    </li>
                                                ))}
                                                {items.length > 3 && (
                                                    <li className="px-1 text-xs text-muted">+{items.length - 3} more</li>
                                                )}
                                            </ul>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}