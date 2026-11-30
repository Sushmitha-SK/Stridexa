import { describe, expect, it } from "vitest";
import { workloadLevel, workloadOption, workloadWarning } from "@/lib/workload";

describe("workload", () => {
    it("classifies open task counts", () => {
        expect(workloadLevel(0)).toBe("ok");
        expect(workloadLevel(4)).toBe("ok");
        expect(workloadLevel(5)).toBe("busy");
        expect(workloadLevel(8)).toBe("overloaded");
    });
    it("warns only when someone is busy or overloaded", () => {
        expect(workloadWarning("Priya", 2)).toBeNull();
        expect(workloadWarning("Priya", 6)).toContain("full plate");
        expect(workloadWarning("Priya", 9)).toContain("9 open tasks");
    });
    it("labels dropdown options with the count", () => {
        expect(workloadOption("Priya", 3)).toBe("Priya · 3 open");
    });
});