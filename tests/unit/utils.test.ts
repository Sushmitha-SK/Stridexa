import { describe, expect, it } from "vitest";
import { cn, parsePage } from "@/lib/utils";

describe("cn", () => {
    it("drops falsy values", () => {
        expect(cn("a", false && "b", "c")).toBe("a c");
    });
    it("lets the later Tailwind class win", () => {
        expect(cn("px-2", "px-4")).toBe("px-4");
    });
});

describe("parsePage", () => {
    it("defaults to page 1 for missing or bad input", () => {
        for (const raw of [undefined, "", "abc", "0", "-2"]) expect(parsePage(raw)).toBe(1);
    });
    it("accepts positive integers and ignores decimals", () => {
        expect(parsePage("3")).toBe(3);
        expect(parsePage("2.7")).toBe(2);
    });
});