import { STATUSES, type Priority, type Status } from "@/lib/constants";

export type DemoCard = {
    id: string;
    key: string;
    title: string;
    priority: Priority;
    status: Status;
    assignee: string;
};

/** Sample data for the landing-page board. Nothing here touches the database. */
export const DEMO_CARDS: DemoCard[] = [
    { id: "web-1", key: "WEB-1", title: "Audit homepage accessibility", priority: "HIGH", status: "TODO", assignee: "Asha Rao" },
    { id: "web-2", key: "WEB-2", title: "Write empty-state copy", priority: "LOW", status: "TODO", assignee: "Ravi Nair" },
    { id: "web-3", key: "WEB-3", title: "Build pricing table", priority: "URGENT", status: "IN_PROGRESS", assignee: "Meera Iyer" },
    { id: "web-4", key: "WEB-4", title: "Migrate forms to server actions", priority: "MEDIUM", status: "IN_PROGRESS", assignee: "Asha Rao" },
    { id: "web-5", key: "WEB-5", title: "Dark mode colour tokens", priority: "MEDIUM", status: "IN_REVIEW", assignee: "Ravi Nair" },
    { id: "web-6", key: "WEB-6", title: "Clerk organizations and roles", priority: "HIGH", status: "DONE", assignee: "Meera Iyer" },
    { id: "web-7", key: "WEB-7", title: "Set up CI and Playwright", priority: "MEDIUM", status: "DONE", assignee: "Asha Rao" },
];

/** The card that moves by itself once, shortly after the page loads. */
export const DEMO_AUTOPLAY_ID = "web-3";

export function nextStatus(status: Status): Status | null {
    const i = STATUSES.indexOf(status);
    return i >= 0 && i < STATUSES.length - 1 ? STATUSES[i + 1] : null;
}

/** Pure: returns a new list with the card one column forward, at the top of that column. */
export function advance(cards: DemoCard[], id: string): DemoCard[] {
    const card = cards.find((c) => c.id === id);
    const to = card && nextStatus(card.status);
    if (!card || !to) return cards;

    const rest = cards.filter((c) => c.id !== id);
    const moved: DemoCard = { ...card, status: to };
    const at = rest.findIndex((c) => c.status === to);
    return at === -1 ? [...rest, moved] : [...rest.slice(0, at), moved, ...rest.slice(at)];
}
