import { describe, expect, it } from "vitest";
import { csvCell, taskRows, toCSV } from "@/lib/csv";
import type { TaskDTO } from "@/lib/types";

describe("csv", () => {
    it("quotes commas, quotes and newlines", () => {
        expect(csvCell("plain")).toBe("plain");
        expect(csvCell("a,b")).toBe('"a,b"');
        expect(csvCell('say "hi"')).toBe('"say ""hi"""');
        expect(csvCell("line1\nline2")).toBe('"line1\nline2"');
    });
    it("neutralises spreadsheet formulas", () => {
        expect(csvCell("=SUM(A1:A9)")).toBe("'=SUM(A1:A9)");
        expect(csvCell("+1")).toBe("'+1");
        expect(csvCell("-2")).toBe("'-2");
        expect(csvCell("@cmd")).toBe("'@cmd");
    });
    it("joins rows with CRLF", () => {
        expect(toCSV([["a", "b"], ["c", "d"]])).toBe("a,b\r\nc,d");
    });
    it("builds task rows with names and labels", () => {
        const t: TaskDTO = {
            id: "1", projectId: "p", number: 3, key: "WEB-3", title: "Fix, now", description: null,
            status: "TODO", priority: "HIGH", position: "a0", assigneeId: "u1", reviewerId: null,
            labelIds: ["l1"], createdById: "u1", dueDate: "2026-12-01T12:00:00.000Z",
            createdAt: "2026-11-20T09:00:00.000Z",
        };
        const rows = taskRows([t], (id) => (id === "u1" ? "Priya" : ""), [{ id: "l1", name: "Bug", color: "red" }]);
        expect(rows[0][0]).toBe("Key");
        expect(rows[1]).toEqual(["WEB-3", "Fix, now", "TODO", "HIGH", "Priya", "", "Bug", "2026-12-01", "2026-11-20"]);
    });
});