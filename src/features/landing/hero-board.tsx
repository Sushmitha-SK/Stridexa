"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { STATUSES, STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { DEMO_AUTOPLAY_ID, DEMO_CARDS, advance, nextStatus, type DemoCard } from "./demo-board";

// Each column sits a little higher than the one before it, like steps.
// Only from md up, where the four columns are side by side.
const STEP = ["md:mt-20", "md:mt-14", "md:mt-7", "md:mt-0"];

const cardBase =
    "flex w-full flex-col gap-2 rounded-lg border border-line bg-surface p-3 text-left";

export function HeroBoard() {
    const [cards, setCards] = useState(DEMO_CARDS);
    const [arrived, setArrived] = useState<string | null>(null);
    const [announcement, setAnnouncement] = useState("");
    const touched = useRef(false);
    const uid = useId();

    // One orchestrated moment: shortly after load a card steps forward on its own, then it stops.
    // Skipped for people who ask their system to reduce motion, and if they got there first.
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setTimeout(() => {
            if (touched.current) return;
            setCards((c) => advance(c, DEMO_AUTOPLAY_ID));
            setArrived(DEMO_AUTOPLAY_ID);
        }, 1400);
        return () => clearTimeout(timer);
    }, []);

    function move(card: DemoCard) {
        const to = nextStatus(card.status);
        if (!to) return;
        touched.current = true;
        setCards((c) => advance(c, card.id));
        setArrived(card.id);
        setAnnouncement(`${card.key} moved to ${STATUS_LABEL[to]}`);
    }

    return (
        <div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:items-start md:gap-4">
                {STATUSES.map((status, i) => {
                    const column = cards.filter((c) => c.status === status);
                    const labelId = `${uid}-${status}`;
                    return (
                        <div
                            key={status}
                            className={cn("rounded-2xl border border-line bg-surface/60 p-3", STEP[i])}
                        >
                            <p id={labelId} className="mb-3 flex items-center justify-between px-1 text-sm font-semibold">
                                {STATUS_LABEL[status]}
                                <span aria-hidden="true" className="font-normal text-muted">
                                    {column.length}
                                </span>
                            </p>
                            <ul aria-labelledby={labelId} className="flex flex-col gap-2">
                                {column.map((card) => (
                                    <li key={card.id}>
                                        <BoardCard card={card} fresh={arrived === card.id} onMove={move} />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                })}
            </div>

            <p className="mt-8 text-sm text-muted">
                Sample project. Select a card to move it forward, or press Tab then Enter.
            </p>
            {/* Announces the result of a move to screen readers */}
            <p role="status" className="sr-only">
                {announcement}
            </p>
        </div>
    );
}

function BoardCard({
    card,
    fresh,
    onMove,
}: {
    card: DemoCard;
    fresh: boolean;
    onMove: (card: DemoCard) => void;
}) {
    const to = nextStatus(card.status);
    const content = (
        <>
            <span className="text-xs text-muted">{card.key}</span>
            <span className={cn("text-sm font-semibold leading-snug", !to && "text-muted line-through")}>
                {card.title}
            </span>
            <span className="flex items-center justify-between gap-2">
                <PriorityBadge priority={card.priority} />
                <Avatar member={{ id: card.id, name: card.assignee, imageUrl: "" }} size={22} />
            </span>
        </>
    );

    // Done cards are plain text. Everything else is a real button.
    if (!to) return <div className={cn(cardBase, fresh && "card-arrive")}>{content}</div>;
    return (
        <button
            type="button"
            onClick={() => onMove(card)}
            className={cn(
                cardBase,
                "cursor-pointer transition-colors hover:border-accent",
                fresh && "card-arrive",
            )}
        >
            {content}
            {/* The accessible name is the visible text plus this hint ("Label in Name", WCAG 2.5.3) */}
            <span className="sr-only">Move to {STATUS_LABEL[to]}</span>
        </button>
    );
}
