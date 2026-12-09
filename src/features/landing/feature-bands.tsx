import { cn } from "@/lib/utils";

function Key({ children }: { children: React.ReactNode }) {
    return (
        <kbd className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md border border-b-2 border-line bg-surface px-2 text-sm font-semibold">
            {children}
        </kbd>
    );
}

const SHORTCUTS: { keys: string[]; does: string }[] = [
    { keys: ["C"], does: "Create a task" },
    { keys: ["/"], does: "Search the board" },
    { keys: ["G", "B"], does: "Switch to board, list (L) or calendar (K)" },
    { keys: ["Ctrl", "K"], does: "Jump anywhere (⌘K on Mac)" },
    { keys: ["Space", "←", "→"], does: "Pick up a card and move it" },
];

const ROLES: { role: string; can: string }[] = [
    { role: "Admin", can: "Manages the workspace, including archiving projects." },
    { role: "Project lead", can: "Creates projects and assigns work to anyone." },
    { role: "Member", can: "Creates, edits and moves tasks, and takes work for themselves." },
    { role: "Viewer", can: "Reads everything and changes nothing." },
];

const SAMPLE = [
    { label: "To do", count: 5, bar: "bg-line" },
    { label: "In progress", count: 4, bar: "bg-accent/40" },
    { label: "In review", count: 2, bar: "bg-accent/70" },
    { label: "Done", count: 9, bar: "bg-accent" },
];

function Band({
    title,
    children,
    visual,
    last,
}: {
    title: string;
    children: React.ReactNode;
    visual: React.ReactNode;
    last?: boolean;
}) {
    return (
        <div
            className={cn(
                "grid gap-8 border-t border-line py-12 md:grid-cols-2 md:gap-16",
                last && "border-b",
            )}
        >
            <div className="flex max-w-md flex-col gap-3">
                <h3 className="font-display text-2xl font-semibold tracking-tight">{title}</h3>
                <p className="text-muted">{children}</p>
            </div>
            {visual}
        </div>
    );
}

export function FeatureBands() {
    const total = SAMPLE.reduce((n, s) => n + s.count, 0);
    const done = SAMPLE[SAMPLE.length - 1].count;

    return (
        <section id="features" aria-labelledby="features-title" className="scroll-mt-20">
            <div className="mx-auto max-w-6xl px-5 py-16">
                <h2 id="features-title" className="font-display mb-10 text-3xl font-semibold tracking-tight md:text-4xl">
                    What&apos;s inside
                </h2>

                <Band
                    title="Built for the keyboard, not only the mouse"
                    visual={
                        <dl className="flex flex-col">
                            {SHORTCUTS.map((s) => (
                                <div
                                    key={s.does}
                                    className="flex items-center justify-between gap-4 border-b border-line py-3 first:pt-0 last:border-b-0"
                                >
                                    <dd className="order-2 text-right text-sm text-muted">{s.does}</dd>
                                    <dt className="order-1 flex gap-1.5">
                                        {s.keys.map((k, i) => (
                                            <Key key={`${k}-${i}`}>{k}</Key>
                                        ))}
                                    </dt>
                                </div>
                            ))}
                        </dl>
                    }
                >
                    Create, search, switch views and move cards without leaving the keys. Everything also
                    works with a mouse or a finger.
                </Band>

                <Band
                    title="Everyone knows who owns what"
                    visual={
                        <dl className="flex flex-col">
                            {ROLES.map((r) => (
                                <div
                                    key={r.role}
                                    className="grid gap-1 border-b border-line py-3 first:pt-0 last:border-b-0 sm:grid-cols-[8rem_1fr] sm:gap-4"
                                >
                                    <dt className="font-semibold">{r.role}</dt>
                                    <dd className="text-sm text-muted">{r.can}</dd>
                                </div>
                            ))}
                        </dl>
                    }
                >
                    Each task has one owner and an optional reviewer. Roles are enforced on the server, so a
                    Viewer stays a Viewer.
                </Band>

                <Band
                    last
                    title="See where the work stands"
                    visual={
                        <div className="flex flex-col gap-4">
                            <p className="text-sm text-muted">
                                Sample dashboard: {Math.round((done / total) * 100)}% of {total} tasks complete
                            </p>
                            <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full border border-line">
                                {SAMPLE.map((s) => (
                                    <div key={s.label} className={s.bar} style={{ width: `${(s.count / total) * 100}%` }} />
                                ))}
                            </div>
                            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                                {SAMPLE.map((s) => (
                                    <li key={s.label} className="flex items-center gap-2">
                                        <span aria-hidden="true" className={cn("size-3 rounded-sm border border-line", s.bar)} />
                                        {s.label}
                                        <span className="ml-auto text-muted">{s.count}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    }
                >
                    A dashboard for the numbers, a calendar for due dates, an activity log for what changed,
                    and CSV export when you need the data somewhere else.
                </Band>

                <p className="mt-10 max-w-2xl text-muted">
                    Also included: labels, comments, an inbox for anything that affects you, shareable task
                    links, and undo for moves.
                </p>
            </div>
        </section>
    );
}
