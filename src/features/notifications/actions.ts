"use server";

import { revalidatePath } from "next/cache";
import { requireWorkspace } from "@/lib/auth";
import { db } from "@/lib/db";

export async function markAllRead() {
    const ctx = await requireWorkspace();
    await db.notification.updateMany({
        where: { userId: ctx.userId, readAt: null },
        data: { readAt: new Date() },
    });
    revalidatePath("/", "layout"); 
}