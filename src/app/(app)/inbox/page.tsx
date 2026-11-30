import type { Metadata } from "next";
import { requireWorkspace, getMembers } from "@/lib/auth";
import { getNotifications } from "@/lib/queries";
import { describeActivity } from "@/lib/activity";
import { markAllRead } from "@/features/notifications/actions";
import { Button } from "@/components/ui/button";
import { cn, timeAgo } from "@/lib/utils";
import type { Member } from "@/lib/types";

export const metadata: Metadata = { title: "Inbox" };

export default async function Inbox() {
    const ctx = await requireWorkspace();
    const [items, members] = await Promise.all([
        getNotifications(ctx.userId),
        getMembers(ctx.orgId, ctx.userId),
    ]);
    const nameOf = (id: string) => members.find((m: Member) => m.id === id)?.name ?? "Someone";
    const hasUnread = items.some((n: { read: boolean }) => !n.read);

    return (
        <main className="flex max-w-2xl flex-col gap-4 p-4 md:p-8">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-semibold">Inbox</h1>
                {hasUnread && (
                    <form action={markAllRead}>
                        <Button type="submit">Mark all as read</Button>
                    </form>
                )}
            </div>
            {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
                    You are all caught up. You will see updates here when someone assigns you a task or
                    comments on yours.
                </p>
            ) : (
                <ul className="flex flex-col gap-2">
                    {items.map(
                        (n: {
                            id: string;
                            read: boolean;
                            activity: Parameters<typeof describeActivity>[0];
                        }) => (
                            <li
                                key={n.id}
                                className={cn(
                                    "flex flex-col gap-0.5 rounded-xl border border-line bg-surface p-4 text-sm",
                                    !n.read && "border-accent",
                                )}
                            >
                                <span className={cn(!n.read && "font-semibold")}>
                                    {describeActivity(n.activity, nameOf)}
                                </span>
                                <time className="text-xs text-muted" dateTime={n.activity.createdAt}>
                                    {timeAgo(n.activity.createdAt)}
                                    {!n.read && " · unread"}
                                </time>
                            </li>
                        ),
                    )}
                </ul>
            )}
        </main>
    );
}