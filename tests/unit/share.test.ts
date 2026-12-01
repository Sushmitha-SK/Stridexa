import { describe, expect, it } from "vitest";
import { taskFromParam, taskPath } from "@/lib/share";

describe("share links", () => {
    it("builds a ?task= path, or the bare path when nothing is open", () => {
        expect(taskPath("/projects/WEB", 12)).toBe("/projects/WEB?task=12");
        expect(taskPath("/projects/WEB", null)).toBe("/projects/WEB");
    });

    const tasks = [
        { id: "a", number: 1 },
        { id: "b", number: 12 },
    ];
    it("finds a task by its number", () => {
        expect(taskFromParam(tasks, "12")?.id).toBe("b");
    });
    it("ignores missing, unknown and malformed values", () => {
        expect(taskFromParam(tasks, undefined)).toBeUndefined();
        expect(taskFromParam(tasks, "999")).toBeUndefined();
        expect(taskFromParam(tasks, "12abc")).toBeUndefined();
        expect(taskFromParam(tasks, "")).toBeUndefined();
    });
});