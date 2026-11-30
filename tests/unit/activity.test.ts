import { describe, expect, it, vi } from "vitest";
import { describeActivity, recordActivity } from "@/lib/activity";

function fakeTx() {
    return {
        activity: { create: vi.fn().mockResolvedValue({ id: "act1" }) },
        notification: { createMany: vi.fn().mockResolvedValue({ count: 0 }) },
    };
}
const base = {
    workspaceId: "w",
    projectId: "p",
    taskId: "t",
    actorId: "me",
    type: "TASK_ASSIGNED" as const,
    metadata: {},
};

describe("recordActivity", () => {
    it("notifies each recipient once and never the actor", async () => {
        const tx = fakeTx();
        await recordActivity(tx as never, { ...base, notify: ["a", "me", "a", null, undefined, "b"] });
        expect(tx.notification.createMany).toHaveBeenCalledWith({
            data: [
                { userId: "a", activityId: "act1" },
                { userId: "b", activityId: "act1" },
            ],
        });
    });
    it("writes no notifications when only the actor or nobody is listed", async () => {
        const tx = fakeTx();
        await recordActivity(tx as never, { ...base, notify: ["me", null] });
        await recordActivity(tx as never, base);
        expect(tx.notification.createMany).not.toHaveBeenCalled();
        expect(tx.activity.create).toHaveBeenCalledTimes(2);
    });
});

describe("describeActivity", () => {
    const names: Record<string, string> = { u1: "Asha", u2: "Ravi" };
    const nameOf = (id: string) => names[id] ?? "Someone";
    const act = (type: string, metadata: Record<string, unknown>) => ({
        id: "a",
        type,
        actorId: "u1",
        createdAt: "2026-11-30T00:00:00.000Z",
        metadata,
    });

    it("describes moves with the human status label", () => {
        expect(describeActivity(act("TASK_MOVED", { key: "WEB-1", to: "IN_REVIEW" }), nameOf)).toBe(
            "Asha moved WEB-1 to In review",
        );
    });
    it("distinguishes taking, assigning and unassigning", () => {
        expect(describeActivity(act("TASK_ASSIGNED", { key: "WEB-1", assigneeId: "u1" }), nameOf)).toBe("Asha took WEB-1");
        expect(describeActivity(act("TASK_ASSIGNED", { key: "WEB-1", assigneeId: "u2" }), nameOf)).toBe("Asha assigned WEB-1 to Ravi");
        expect(describeActivity(act("TASK_ASSIGNED", { key: "WEB-1", assigneeId: null }), nameOf)).toBe("Asha unassigned WEB-1");
    });
    it("falls back gracefully for unknown types and people", () => {
        expect(describeActivity(act("SOMETHING_NEW", {}), nameOf)).toBe("Asha made a change");
        expect(describeActivity({ ...act("TASK_CREATED", { key: "WEB-2", title: "X" }), actorId: "zz" }, nameOf)).toBe("Someone created WEB-2 X");
    });
});