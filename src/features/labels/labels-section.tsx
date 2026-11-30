"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { LABEL_CLASS, LABEL_COLORS, type LabelColor } from "@/lib/constants";
import type { LabelDTO, TaskDTO } from "@/lib/types";
import { unwrap } from "@/lib/unwrap";
import { cn } from "@/lib/utils";
import { createLabel } from "./actions";

export function LabelsSection({
    task,
    labels,
    onLabels,
}: {
    task: TaskDTO;
    labels: LabelDTO[];
    onLabels: (taskId: string, labelIds: string[]) => void;
}) {
    const qc = useQueryClient();
    const [name, setName] = useState("");
    const [color, setColor] = useState<LabelColor>("indigo");

    const add = useMutation({
        mutationFn: (v: { name: string; color: LabelColor }) => unwrap(createLabel(v)),
        onSuccess: (l) => {
            setName("");
            qc.setQueryData<LabelDTO[]>(["labels"], (old) => [...(old ?? []), l]);
            onLabels(task.id, [...task.labelIds, l.id]); // attach the new label right away
        },
        onError: (e: Error) => toast.error(e.message),
    });

    return (
        <section aria-label="Labels" className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">Labels</h3>
            {labels.length === 0 && (
                <p className="text-sm text-muted">No labels yet. Create the first one below.</p>
            )}
            <ul className="flex flex-wrap gap-2">
                {labels.map((l) => {
                    const on = task.labelIds.includes(l.id);
                    return (
                        <li key={l.id}>
                            <label
                                className={cn(
                                    "flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-sm",
                                    on ? "border-accent bg-accent-soft" : "border-line",
                                )}
                            >
                                <input
                                    type="checkbox"
                                    checked={on}
                                    onChange={() =>
                                        onLabels(task.id, on ? task.labelIds.filter((id) => id !== l.id) : [...task.labelIds, l.id])
                                    }
                                />
                                <span className={cn("rounded px-1.5 text-xs font-semibold", LABEL_CLASS[l.color])}>
                                    {l.name}
                                </span>
                            </label>
                        </li>
                    );
                })}
            </ul>
            <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (name.trim()) add.mutate({ name, color });
                }}
            >
                <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="New label name"
                    aria-label="New label name"
                    maxLength={30}
                    className="max-w-44"
                />
                <Select
                    aria-label="Label colour"
                    value={color}
                    onChange={(e) => setColor(e.target.value as LabelColor)}
                    className="w-auto"
                >
                    {LABEL_COLORS.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </Select>
                <Button type="submit" disabled={add.isPending || !name.trim()}>
                    Add label
                </Button>
            </form>
        </section>
    );
}