// import type { Priority } from "./constants";
// import type { TaskDTO } from "./types";

// export type Filters = {
//     search: string;
//     priority: Priority | "ALL";
//     assignee: string;
//     label: string;
// };

// export function filterTasks(tasks: TaskDTO[], f: Filters) {
//     const q = f.search.trim().toLowerCase();
//     return tasks.filter((t) => {
//         if (q && !`${t.key} ${t.title}`.toLowerCase().includes(q)) return false;
//         if (f.priority !== "ALL" && t.priority !== f.priority) return false;
//         if (f.assignee === "NONE" && t.assigneeId) return false;
//         if (f.assignee !== "ALL" && f.assignee !== "NONE" && t.assigneeId !== f.assignee) return false;
//         if (f.label !== "ALL" && !t.labelIds.includes(f.label)) return false;
//         return true;
//     });
// }

import type { Priority } from "./constants";
import type { TaskDTO } from "./types";

export type Filters = {
    search: string;
    priority: Priority | "ALL";
    assignee: string; // member id, "ALL" or "NONE"
    label: string; // label id or "ALL"
};

export function filterTasks(tasks: TaskDTO[], f: Filters) {
    const q = f.search.trim().toLowerCase();
    return tasks.filter((t) => {
        if (q && !`${t.key} ${t.title}`.toLowerCase().includes(q)) return false;
        if (f.priority !== "ALL" && t.priority !== f.priority) return false;
        if (f.assignee === "NONE" && t.assigneeId) return false;
        if (f.assignee !== "ALL" && f.assignee !== "NONE" && t.assigneeId !== f.assignee) return false;
        if (f.label !== "ALL" && !t.labelIds.includes(f.label)) return false;
        return true;
    });
}