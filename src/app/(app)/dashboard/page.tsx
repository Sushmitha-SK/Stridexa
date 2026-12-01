import type { Metadata } from "next";
import Link from "next/link";
import { requireWorkspace, getMembers } from "@/lib/auth";
import { getDashboard } from "@/lib/queries";
import { STATUS_LABEL } from "@/lib/constants";
import { formatDue } from "@/lib/utils";
import { StatusChart, WorkloadChart } from "@/features/dashboard/charts";
import { Timeline } from "@/features/activity/timeline";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
    const ctx = await requireWorkspace();
    const [d, members] = await Promise.all([
        getDashboard(ctx.workspaceId, ctx.userId),
        getMembers(ctx.orgId, ctx.userId),
    ]);

    const stats = [
        { label: "Complete", value: `${d.percent}%`, hint: `${d.done} of ${d.total} tasks` },
        { label: "Assigned to you", value: String(d.mine), hint: "Open tasks" },
        { label: "Needs triage", value: String(d.unassigned), hint: "Open and unassigned" },
        { label: "Overdue", value: String(d.overdue), hint: "Past their due date" },
    ];
    const card = "flex flex-col gap-3 rounded-xl border border-line bg-surface p-5";

    return (
        <main className="flex flex-col gap-6 p-4 md:p-8">
            <h1 className="text-xl font-semibold">Dashboard</h1>

            {d.total === 0 ? (
                <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-muted">
                    Nothing to track yet.{" "}
                    <Link href="/projects" className="font-semibold text-accent underline">
                        Create your first project
                    </Link>{" "}
                    and add a few tasks.
                </div>
            ) : (
                <>
                    <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {stats.map((s) => (
                            <div key={s.label} className={card}>
                                <span className="text-sm text-muted">{s.label}</span>
                                <span className="text-3xl font-semibold">{s.value}</span>
                                <span className="text-xs text-muted">{s.hint}</span>
                            </div>
                        ))}
                    </section>

                    <section className="grid gap-4 lg:grid-cols-2">
                        <div className={card}>
                            <h2 className="text-sm font-semibold">Tasks by status</h2>
                            <StatusChart
                                data={d.byStatus.map((s) => ({ label: STATUS_LABEL[s.status], count: s.count }))}
                            />
                        </div>
                        <div className={card}>
                            <h2 className="text-sm font-semibold">Open tasks per person</h2>
                            <WorkloadChart
                                data={d.workload.map((w) => ({
                                    name: members.find((m) => m.id === w.id)?.name ?? "Someone",
                                    count: w.count,
                                }))}
                            />
                        </div>
                    </section>

                    <section className="grid gap-4 lg:grid-cols-2">
                        <div className={card}>
                            <h2 className="text-sm font-semibold">Due in the next 7 days</h2>
                            {d.dueSoon.length === 0 ? (
                                <p className="text-sm text-muted">Nothing due soon.</p>
                            ) : (
                                <ul className="flex flex-col gap-2">
                                    {d.dueSoon.map((t) => (
                                        <li key={t.id} className="flex items-center justify-between gap-3 text-sm">
                                            <Link href={`/projects/${t.projectKey}`} className="hover:underline">
                                                <span className="text-muted">{t.key}</span> {t.title}
                                            </Link>
                                            <span className={t.overdue ? "font-semibold text-red-700 dark:text-red-300" : "text-muted"}>
                                                {t.overdue ? "Overdue · " : ""}
                                                {formatDue(t.dueDate)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <div className={card}>
                            <h2 className="text-sm font-semibold">Recent activity</h2>
                            <Timeline items={d.activity} members={members} />
                        </div>
                    </section>
                </>
            )}
        </main>
    );
}