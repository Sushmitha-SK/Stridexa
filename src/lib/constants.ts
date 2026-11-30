export const STATUSES = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
    TODO: "To do",
    IN_PROGRESS: "In progress",
    IN_REVIEW: "In review",
    DONE: "Done",
};

export const PRIORITIES = ["NONE", "LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const PRIORITY_LABEL: Record<Priority, string> = {
    NONE: "No priority",
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Urgent",
};

export const PRIORITY_CLASS: Record<Priority, string> = {
    NONE: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    LOW: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    MEDIUM: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
    HIGH: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
    URGENT: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export const PRIORITY_RANK: Record<Priority, number> = {
    URGENT: 4,
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
    NONE: 0,
};

export const ACTIVITY_TYPES = [
    "TASK_CREATED",
    "TASK_UPDATED",
    "TASK_MOVED",
    "TASK_ASSIGNED",
    "TASK_REVIEW_REQUESTED",
    "TASK_DELETED",
    "COMMENT_ADDED",
    "PROJECT_CREATED",
    "PROJECT_ARCHIVED",
] as const;
export type ActivityTypeName = (typeof ACTIVITY_TYPES)[number];

export const ACTIVITY_LABEL: Record<ActivityTypeName, string> = {
    TASK_CREATED: "Task created",
    TASK_UPDATED: "Task updated",
    TASK_MOVED: "Task moved",
    TASK_ASSIGNED: "Task assigned",
    TASK_REVIEW_REQUESTED: "Review requested",
    TASK_DELETED: "Task deleted",
    COMMENT_ADDED: "Comment added",
    PROJECT_CREATED: "Project created",
    PROJECT_ARCHIVED: "Project archived",
};
export const WORKLOAD_BUSY = 5;
export const WORKLOAD_OVERLOADED = 8;

export const LABEL_COLORS = ["gray", "indigo", "sky", "green", "amber", "red", "pink"] as const;
export type LabelColor = (typeof LABEL_COLORS)[number];

export const LABEL_CLASS: Record<LabelColor, string> = {
    gray: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    indigo: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
    sky: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
    green: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
    amber: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    red: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
    pink: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200",
};