export function taskPath(pathname: string, number: number | null) {
    return number ? `${pathname}?task=${number}` : pathname;
}

export function taskFromParam<T extends { id: string; number: number }>(
    tasks: T[],
    param: string | undefined,
) {
    if (!param || !/^\d+$/.test(param)) return undefined;
    return tasks.find((t) => String(t.number) === param);
}