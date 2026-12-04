import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: { path: "prisma/migrations", seed: "npx tsx prisma/seed.ts" },
    // Read directly (not env()) so `prisma generate` works on CI before DATABASE_URL is set.
    datasource: { url: process.env.DATABASE_URL ?? "" },
});