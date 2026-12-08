"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useUI } from "@/stores/ui.store";

const group =
    "text-xs text-muted [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 hover:text-ink";

export function CommandPalette({ projects }: { projects: { key: string; name: string }[] }) {
    const router = useRouter();
    const pathname = usePathname();
    const { paletteOpen, setPaletteOpen, setNewTaskOpen } = useUI();

    // Ctrl/Cmd+K toggles the palette from anywhere. (Unlike single-key shortcuts,
    // a modifier combo is safe to allow even while typing in a field.)
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setPaletteOpen(!useUI.getState().paletteOpen);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [setPaletteOpen]);

    const go = (href: string) => {
        setPaletteOpen(false);
        router.push(href);
    };

    const onProject = pathname.startsWith("/projects/");
    const itemClass =
        "flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm aria-selected:bg-accent-soft";

    return (
        <Command.Dialog
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            label="Command palette"
            overlayClassName="fixed inset-0 z-40 bg-black/45"
            contentClassName="fixed left-1/2 top-[15vh] z-50 w-[min(92vw,560px)] -translate-x-1/2 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
        >
            <Command.Input
                placeholder="Type a command or search projects"
                className="min-h-12 w-full border-b border-line bg-transparent px-4 text-sm outline-none"
            />
            <Command.List className="max-h-80 overflow-y-auto p-2">
                <Command.Empty className="px-3 py-6 text-center text-sm text-muted">
                    Nothing matches. Try a project name or “inbox”.
                </Command.Empty>
                {onProject && (
                    <Command.Group heading="Actions" className={group}>
                        <Command.Item
                            className={itemClass}
                            onSelect={() => {
                                setPaletteOpen(false);
                                setNewTaskOpen(true);
                            }}
                        >
                            Create task
                        </Command.Item>
                    </Command.Group>
                )}
                <Command.Group heading="Go to" className={group}>
                    {[
                        ["Dashboard", "/dashboard"],
                        ["Inbox", "/inbox"],
                        ["All projects", "/projects"],
                        ["Activity log", "/activity"],
                        ["Settings and members", "/settings"],
                    ].map(([label, href]) => (
                        <Command.Item key={href} className={itemClass} onSelect={() => go(href)}>
                            {label}
                        </Command.Item>
                    ))}
                </Command.Group>
                {projects.length > 0 && (
                    <Command.Group heading="Projects" className={group}>
                        {projects.map((p) => (
                            <Command.Item
                                key={p.key}
                                value={`${p.name} ${p.key}`}
                                className={itemClass}
                                onSelect={() => go(`/projects/${p.key}`)}
                            >
                                {p.name}
                                <span className="ml-2 text-xs text-muted">{p.key}</span>
                            </Command.Item>
                        ))}
                    </Command.Group>
                )}
            </Command.List>
        </Command.Dialog>
    );
}