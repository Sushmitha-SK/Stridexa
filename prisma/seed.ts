/**
 * Demo data for one workspace. Run after you have signed in once.
 * Put both ids in .env (copy them from the Clerk dashboard):
 *   SEED_CLERK_ORG_ID=org_xxx      (personal workspace: use your user id here too)
 *   SEED_CLERK_USER_ID=user_xxx
 * then:  npm run db:seed
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { generateKeyBetween } from "fractional-indexing";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const orgId = process.env.SEED_CLERK_ORG_ID;
const userId = process.env.SEED_CLERK_USER_ID;
if (!orgId || !userId) throw new Error("Set SEED_CLERK_ORG_ID and SEED_CLERK_USER_ID");

const day = 24 * 60 * 60 * 1000;
const due = (n: number) => new Date(Date.now() + n * day);

type Seed = [
  string,
  "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE",
  "NONE" | "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  number | null, // due in N days (negative = overdue), or no due date
];

const projects: { key: string; name: string; description: string; tasks: Seed[] }[] = [
  {
    key: "WEB",
    name: "Website redesign",
    description: "New marketing site with a faster, more accessible design.",
    tasks: [
      ["Set up CI and Playwright", "DONE", "MEDIUM", -6],
      ["Clerk organizations and roles", "DONE", "HIGH", -4],
      ["Audit homepage accessibility", "TODO", "HIGH", 5],
      ["Write empty-state copy", "TODO", "LOW", 9],
      ["Build pricing table component", "IN_PROGRESS", "URGENT", 2],
      ["Migrate forms to server actions", "IN_PROGRESS", "MEDIUM", 7],
      ["Dark mode colour tokens", "IN_REVIEW", "MEDIUM", 1],
      ["Fix overdue image sizes", "TODO", "URGENT", -2],
    ],
  },
  {
    key: "APP",
    name: "Mobile app",
    description: "Companion app for iOS and Android.",
    tasks: [
      ["Design onboarding flow", "IN_REVIEW", "HIGH", 3],
      ["Push notification prototype", "TODO", "MEDIUM", 14],
      ["Offline mode research", "TODO", "LOW", null],
      ["App store assets", "DONE", "LOW", -10],
    ],
  },
];

const LABELS = [
  { name: "Bug", color: "red" },
  { name: "Feature", color: "indigo" },
  { name: "Design", color: "pink" },
];

function labelFor(title: string) {
  if (/fix|bug|overdue/i.test(title)) return "Bug";
  if (/design|dark mode|onboarding|copy|assets/i.test(title)) return "Design";
  return "Feature";
}

async function main() {
  // upsert: re-running never creates a second workspace
  const workspace = await db.workspace.upsert({
    where: { clerkOrgId: orgId! },
    update: {},
    create: { clerkOrgId: orgId!, name: "Demo workspace", slug: orgId!.toLowerCase() },
  });

  const labelIds: Record<string, string> = {};
  for (const l of LABELS) {
    const found = await db.label.findFirst({ where: { workspaceId: workspace.id, name: l.name } });
    const label = found ?? (await db.label.create({ data: { workspaceId: workspace.id, ...l } }));
    labelIds[l.name] = label.id;
  }

  for (const p of projects) {
    const existing = await db.project.findFirst({ where: { workspaceId: workspace.id, key: p.key } });
    if (existing) {
      console.log(`Skipping ${p.key}, it already exists`);
      continue;
    }
    const project = await db.project.create({
      data: {
        workspaceId: workspace.id,
        key: p.key,
        name: p.name,
        description: p.description,
        createdById: userId!,
        taskCounter: p.tasks.length, // keep the counter in step with the tasks we create
      },
    });

    const last: Record<string, string | null> = {};
    let n = 0;
    for (const [title, status, priority, dueIn] of p.tasks) {
      n += 1;
      // append to the bottom of each column using fractional positions
      const position = generateKeyBetween(last[status] ?? null, null);
      last[status] = position;
      const task = await db.task.create({
        data: {
          projectId: project.id,
          number: n,
          title,
          status,
          priority,
          position,
          createdById: userId!,
          // Odd-numbered tasks stay unassigned so "Needs triage" has something to show.
          assigneeId: n % 2 === 0 ? userId! : null,
          reviewerId: status === "IN_REVIEW" ? userId! : null,
          dueDate: dueIn === null ? null : due(dueIn),
        },
      });
      await db.taskLabel.create({ data: { taskId: task.id, labelId: labelIds[labelFor(title)] } });
      await db.activity.create({
        data: {
          workspaceId: workspace.id,
          projectId: project.id,
          taskId: task.id,
          actorId: userId!,
          type: "TASK_CREATED",
          metadata: { key: `${p.key}-${n}`, title },
        },
      });
    }
    console.log(`Seeded ${p.key} with ${p.tasks.length} tasks`);
  }
}

main().finally(() => db.$disconnect());