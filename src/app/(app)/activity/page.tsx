import type { Metadata } from "next";
import Link from "next/link";
import { requireWorkspace, getMembers } from "@/lib/auth";
import { ACTIVITY_PAGE_SIZE, getActivityPage } from "@/lib/queries";
import { ACTIVITY_LABEL, ACTIVITY_TYPES } from "@/lib/constants";
import { parsePage } from "@/lib/utils";
import { Timeline } from "@/features/activity/timeline";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Activity log" };

export default async function ActivityPage({
    searchParams,
}: {
    searchParams: Promise<{ type?: string; page?: string }>;
}) {
    const sp = await searchParams;
    const ctx = await requireWorkspace();
    const page = parsePage(sp.page);
    const [{ items, hasMore, type }, members] = await Promise.all([
        getActivityPage(ctx.workspaceId, { type: sp.type, page }),
        getMembers(ctx.orgId, ctx.userId),
    ]);

    const href = (p: number) => {
        const q = new URLSearchParams();
        if (type) q.set("type", type);
        if (p > 1) q.set("page", String(p));
        const s = q.toString();
        return `/activity${s ? `?${s}` : ""}`;
    };

    return (
        <main className="flex max-w-3xl flex-col gap-5 p-4 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-semibold">Activity log</h1>
                {/* A plain GET form: filtering works without any client JavaScript. */}
                <form method="get" className="flex items-center gap-2">
                    <label htmlFor="type" className="sr-only">
                        Filter by event type
                    </label>
                    <select
                        id="type"
                        name="type"
                        defaultValue={type ?? ""}
                        className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm"
                    >
                        <option value="">All events</option>
                        {ACTIVITY_TYPES.map((t) => (
                            <option key={t} value={t}>
                                {ACTIVITY_LABEL[t]}
                            </option>
                        ))}
                    </select>
                    <Button type="submit">Filter</Button>
                </form>
            </div>

            <p className="text-sm text-muted">
                Every change in this workspace, newest first. Showing {ACTIVITY_PAGE_SIZE} per page.
            </p>

            <div className="rounded-xl border border-line bg-surface p-5">
                <Timeline items={items} members={members} empty="No events match this filter." />
            </div>

            <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
                {page > 1 ? (
                    <Link href={href(page - 1)} className="font-semibold text-accent underline">
                        ← Newer
                    </Link>
                ) : (
                    <span />
                )}
                <span className="text-muted">Page {page}</span>
                {hasMore ? (
                    <Link href={href(page + 1)} className="font-semibold text-accent underline">
                        Older →
                    </Link>
                ) : (
                    <span />
                )}
            </nav>
        </main>
    );
}