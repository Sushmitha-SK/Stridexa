import { z } from "zod";
import { LABEL_COLORS } from "@/lib/constants";

export const createLabelSchema = z.object({
    name: z.string().trim().min(1, "Enter a label name").max(30),
    color: z.enum(LABEL_COLORS),
});

export const setLabelsSchema = z.object({
    taskId: z.string().min(1),
    labelIds: z.array(z.string().min(1)).max(10),
});