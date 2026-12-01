import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDue(iso: string | null) {
    if (!iso) return null;
    return new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric" });
}

export function isOverdue(iso: string | null, status: string) {
    return !!iso && status !== "DONE" && new Date(iso).getTime() < Date.now();
}

export function timeAgo(iso: string) {
    const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return "just now";
    const m = Math.round(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.round(h / 24)}d ago`;
}

export function parsePage(raw: string | undefined) {
    return Math.max(1, Number.parseInt(raw ?? "1", 10) || 1);
}