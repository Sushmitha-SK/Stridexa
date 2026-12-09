import { describe, expect, it } from "vitest";
import { DEMO_CARDS, advance, nextStatus, type DemoCard } from "@/features/landing/demo-board";

const ids = (cards: DemoCard[], status: DemoCard["status"]) =>
    cards.filter((c) => c.status === status).map((c) => c.id);

describe("nextStatus", () => {
    it("walks the columns in order and stops at Done", () => {
        expect(nextStatus("TODO")).toBe("IN_PROGRESS");
        expect(nextStatus("IN_PROGRESS")).toBe("IN_REVIEW");
        expect(nextStatus("IN_REVIEW")).toBe("DONE");
        expect(nextStatus("DONE")).toBeNull();
    });
});

describe("advance", () => {
    it("moves a card one column forward and puts it at the top of that column", () => {
        const before = ids(DEMO_CARDS, "IN_REVIEW");
        const after = advance(DEMO_CARDS, "web-1"); // web-1 starts in To do
        expect(ids(after, "TODO")).not.toContain("web-1");
        expect(ids(after, "IN_PROGRESS")[0]).toBe("web-1");
        expect(ids(after, "IN_REVIEW")).toEqual(before); // other columns untouched
    });

    it("appends to an empty column", () => {
        const only: DemoCard[] = [{ ...DEMO_CARDS[0], status: "IN_REVIEW" }];
        const after = advance(only, DEMO_CARDS[0].id);
        expect(after[0].status).toBe("DONE");
        expect(after).toHaveLength(1);
    });

    it("does nothing for a Done card or an unknown id", () => {
        const done = DEMO_CARDS.find((c) => c.status === "DONE")!;
        expect(advance(DEMO_CARDS, done.id)).toBe(DEMO_CARDS);
        expect(advance(DEMO_CARDS, "nope")).toBe(DEMO_CARDS);
    });

    it("never mutates the original list", () => {
        const snapshot = JSON.stringify(DEMO_CARDS);
        advance(DEMO_CARDS, "web-1");
        expect(JSON.stringify(DEMO_CARDS)).toBe(snapshot);
    });
});
