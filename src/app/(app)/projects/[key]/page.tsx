import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireWorkspace, getMembers } from "@/lib/auth";
import { getLabels, getProjectByKey, getProjectTasks, getWorkload } from "@/lib/queries";
import { ProjectView } from "@/features/board/project-view";
import { taskFromParam } from "@/lib/share";


export async function generateMetadata({
    params,
}: {
    params: Promise<{ key: string }>;
}): Promise<Metadata> {
    const { key } = await params;
    return { title: key.toUpperCase() };
}

export default async function ProjectPage({ params,
    searchParams, }:
    {
        params: Promise<{ key: string }>;
        searchParams: Promise<{ task?: string }>;
    }) {
    const { key } = await params;
    const { task } = await searchParams;

    const ctx = await requireWorkspace();
    const project = await getProjectByKey(ctx.workspaceId, key.toUpperCase());
    if (!project) notFound();


    const [tasks, members, workload, labels] = await Promise.all([
        getProjectTasks(project.id, project.key),
        getMembers(ctx.orgId, ctx.userId),
        getWorkload(ctx.workspaceId),
        getLabels(ctx.workspaceId)
    ]);

    const shared = taskFromParam(tasks, task);

    return (
        <ProjectView
            projectKey={project.key}
            projectName={project.name}
            currentUserId={ctx.userId}
            role={ctx.role}
            members={members}
            initialTasks={tasks}
            initialWorkload={workload}
            initialLabels={labels}
            initialTaskId={shared?.id ?? null}
        />
    );
}