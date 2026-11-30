import type { Member } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Avatar({
    member,
    size = 24,
    className,
}: {
    member?: Member | null;
    size?: number;
    className?: string;
}) {
    const initials = member?.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
    return (
        <span
            title={member?.name ?? "Unassigned"}
            style={{ width: size, height: size, fontSize: Math.max(10, size / 2.4) }}
            className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent",
                className,
            )}
        >
            {initials || "–"}
        </span>
    );
}