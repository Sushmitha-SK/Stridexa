import type { ActivityDTO, Member } from "@/lib/types";
import { describeActivity } from "@/lib/activity";
import { timeAgo } from "@/lib/utils";

export function Timeline({
    items,
    members,
    empty = "No activity yet.",
}: {
    items: ActivityDTO[];
    members: Member[];
    empty?: string;
}) {
    const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? "Someone";
    if (!items.length) return <p className="text-sm text-muted">{empty}</p>;
    return (
        <ol className="flex flex-col gap-3">
            {items.map((a) => (
                <li key={a.id} className="flex flex-col text-sm">
                    <span>{describeActivity(a, nameOf)}</span>
                    <time className="text-xs text-muted" dateTime={a.createdAt}>
                        {timeAgo(a.createdAt)}
                    </time>
                </li>
            ))}
        </ol>
    );
}