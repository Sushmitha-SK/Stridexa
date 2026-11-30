import { describe, expect, it } from "vitest";
import { createLabelSchema, setLabelsSchema } from "@/features/labels/schema";

describe("createLabelSchema", () => {
    it("accepts a name and a known colour, trimming the name", () => {
        expect(createLabelSchema.parse({ name: "  bug ", color: "red" }).name).toBe("bug");
    });
    it("rejects empty or long names and unknown colours", () => {
        expect(createLabelSchema.safeParse({ name: " ", color: "red" }).success).toBe(false);
        expect(createLabelSchema.safeParse({ name: "x".repeat(31), color: "red" }).success).toBe(false);
        expect(createLabelSchema.safeParse({ name: "bug", color: "neon" }).success).toBe(false);
    });
});

describe("setLabelsSchema", () => {
    it("allows up to 10 labels and no empty ids", () => {
        expect(setLabelsSchema.safeParse({ taskId: "t", labelIds: [] }).success).toBe(true);
        expect(setLabelsSchema.safeParse({ taskId: "t", labelIds: Array(11).fill("a") }).success).toBe(false);
        expect(setLabelsSchema.safeParse({ taskId: "t", labelIds: [""] }).success).toBe(false);
    });
});