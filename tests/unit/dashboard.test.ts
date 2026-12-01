import { describe, expect, it } from "vitest";
import { buildDashboard, type DashTask } from "@/lib/dashboard";

const NOW = Date.parse("2026-11-30T12:00:00.000Z");
const day = (d: string) => new Date(`${d}T12:00:00.000Z`);
const task = (o: Partial<DashTask>): DashTask => ({
  id: "t",
  number: 1,
  title: "Task",
  status: "TODO",
  dueDate: null,
  assigneeId: null,
  project: { key: "WEB", name: "Website" },
  ...o,
});

describe("buildDashboard", () => {
  it("handles an empty workspace", () => {
    const d = buildDashboard([], "me", NOW);
    expect(d.total).toBe(0);
    expect(d.percent).toBe(0);
    expect(d.byStatus.map((s) => s.count)).toEqual([0, 0, 0, 0]);
  });

  it("counts statuses and completion", () => {
    const d = buildDashboard(
      [
        task({ id: "1", status: "DONE" }),
        task({ id: "2", status: "DONE" }),
        task({ id: "3" }),
        task({ id: "4", status: "IN_PROGRESS" }),
      ],
      "me",
      NOW,
    );
    expect(d.total).toBe(4);
    expect(d.done).toBe(2);
    expect(d.percent).toBe(50);
    expect(d.byStatus.map((s) => s.count)).toEqual([1, 1, 0, 2]); // TODO, IN_PROGRESS, IN_REVIEW, DONE
  });

  it("counts only open tasks as overdue, mine and unassigned", () => {
    const d = buildDashboard(
      [
        task({ id: "1", dueDate: day("2026-11-25"), assigneeId: "me" }), // open, overdue, mine
        task({ id: "2", dueDate: day("2026-11-25"), assigneeId: "me", status: "DONE" }), // done: ignored
        task({ id: "3" }), // open, unassigned
      ],
      "me",
      NOW,
    );
    expect(d.overdue).toBe(1);
    expect(d.mine).toBe(1);
    expect(d.unassigned).toBe(1);
  });

  it("counts open tasks per assignee for the workload chart", () => {
    const d = buildDashboard(
      [
        task({ id: "1", assigneeId: "a" }),
        task({ id: "2", assigneeId: "a" }),
        task({ id: "3", assigneeId: "a", status: "DONE" }),
        task({ id: "4", assigneeId: "b" }),
      ],
      "me",
      NOW,
    );
    expect(d.workload).toEqual([
      { id: "a", count: 2 },
      { id: "b", count: 1 },
    ]);
  });

  it("lists open tasks due within 7 days (overdue included), soonest first", () => {
    const d = buildDashboard(
      [
        task({ id: "A", dueDate: day("2026-12-03") }),
        task({ id: "B", dueDate: day("2026-11-25") }), // overdue
        task({ id: "C", dueDate: day("2026-12-10") }), // too far
        task({ id: "D", dueDate: day("2026-12-01"), status: "DONE" }), // done
      ],
      "me",
      NOW,
    );
    expect(d.dueSoon.map((t) => t.id)).toEqual(["B", "A"]);
    expect(d.dueSoon[0].overdue).toBe(true);
    expect(d.dueSoon[1].overdue).toBe(false);
    expect(d.dueSoon[0].key).toBe("WEB-1");
  });

  it("shows at most 6 due-soon tasks", () => {
    const many = Array.from({ length: 8 }, (_, i) => task({ id: `t${i}`, dueDate: day("2026-12-01") }));
    expect(buildDashboard(many, "me", NOW).dueSoon).toHaveLength(6);
  });
});