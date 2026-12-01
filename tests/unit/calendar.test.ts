import { dueKey, localDayKey, monthGrid, monthLabel } from "@/lib/calendar";
import { describe, expect, it } from "vitest";

describe("calendar", () => {
  it("builds a 42-day grid starting on a Sunday", () => {
    const grid = monthGrid(2026, 10); // November 2026 (month is 0-based)
    expect(grid).toHaveLength(42);
    expect(new Date(`${grid[0].date}T00:00:00Z`).getUTCDay()).toBe(0);
  });
  it("marks days inside the month", () => {
    const inMonth = monthGrid(2026, 10).filter((c) => c.inMonth);
    expect(inMonth).toHaveLength(30);
    expect(inMonth[0].date).toBe("2026-11-01");
    expect(inMonth.at(-1)?.date).toBe("2026-11-30");
  });
  it("handles December into January", () => {
    expect(monthGrid(2026, 11).some((c) => c.date === "2027-01-02" && !c.inMonth)).toBe(true);
  });
  it("formats the month label and due keys", () => {
    expect(monthLabel(2026, 10)).toBe("November 2026");
    expect(dueKey("2026-11-25T12:00:00.000Z")).toBe("2026-11-25");
    expect(dueKey(null)).toBeNull();
  });
  it("builds 'today' from the LOCAL date, not UTC", () => {
    // Constructed in local time, so this holds in every time zone (including IST early mornings)
    expect(localDayKey(new Date(2026, 10, 30, 1, 0))).toBe("2026-11-30");
    expect(localDayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});