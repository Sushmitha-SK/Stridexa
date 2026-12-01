import { requireWorkspace } from "@/lib/auth";
import { countUnread, getProjects } from "@/lib/queries";
import { Sidebar } from "@/features/command-palette/sidebar";
import { CommandPalette } from "@/features/command-palette/command-palette";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const ctx = await requireWorkspace();
    const [projects, unread] = await Promise.all([
        getProjects(ctx.workspaceId),
        countUnread(ctx.userId),
    ]);
    const nav = projects.map((p) => ({ key: p.key, name: p.name }));

    return (
        <div className="grid min-h-dvh grid-cols-1 md:grid-cols-[232px_1fr]">
            <Sidebar projects={nav} unread={unread} />
            <div className="min-w-0">{children}</div>
            <CommandPalette projects={nav} />
        </div>
    );
}