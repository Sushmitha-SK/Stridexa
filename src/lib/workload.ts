import { WORKLOAD_BUSY, WORKLOAD_OVERLOADED } from "./constants";

export type WorkloadLevel = "ok" | "busy" | "overloaded";

export function workloadLevel(open: number): WorkloadLevel {
    if (open >= WORKLOAD_OVERLOADED) return "overloaded";
    if (open >= WORKLOAD_BUSY) return "busy";
    return "ok";
}

export function workloadOption(name: string, open: number) {
    return `${name} · ${open} open`;
}

export function workloadWarning(name: string, open: number): string | null {
    const level = workloadLevel(open);
    if (level === "overloaded")
        return `${name} already has ${open} open tasks. Consider someone else or re-prioritise.`;
    if (level === "busy") return `${name} has ${open} open tasks, which is a full plate.`;
    return null;
}