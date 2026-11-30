"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import type { Role } from "@/lib/permissions";
import type { CommentDTO, Member } from "@/lib/types";
import { unwrap } from "@/lib/unwrap";
import { timeAgo } from "@/lib/utils";
import { addComment, deleteComment, editComment } from "./actions";

export function CommentsSection({
    taskId,
    comments,
    members,
    role,
    currentUserId,
    onChanged,
}: {
    taskId: string;
    comments: CommentDTO[] | undefined;
    members: Member[];
    role: Role;
    currentUserId: string;
    onChanged: () => void;
}) {
    const memberById = new Map(members.map((m) => [m.id, m]));
    const readOnly = role === "viewer";
    const moderator = role === "admin" || role === "lead";
    const [text, setText] = useState("");
    const [editing, setEditing] = useState<string | null>(null);
    const [draft, setDraft] = useState("");
    const onError = (e: Error) => toast.error(e.message);

    const post = useMutation({
        mutationFn: (body: string) => unwrap(addComment({ taskId, body })),
        onSuccess: () => {
            setText("");
            onChanged();
        },
        onError,
    });
    const edit = useMutation({
        mutationFn: (v: { id: string; body: string }) => unwrap(editComment(v)),
        onSuccess: () => {
            setEditing(null);
            onChanged();
        },
        onError,
    });
    const remove = useMutation({
        mutationFn: (id: string) => unwrap(deleteComment(id)),
        onSuccess: onChanged,
        onError,
    });

    return (
        <section aria-label="Comments" className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">Comments</h3>
            {comments?.length === 0 && <p className="text-sm text-muted">No comments yet.</p>}
            <ul className="flex flex-col gap-3">
                {comments?.map((c) => {
                    const author = memberById.get(c.authorId);
                    const mine = c.authorId === currentUserId;
                    return (
                        <li key={c.id} className="flex gap-2 text-sm">
                            <Avatar member={author} />
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <span>
                                    <strong>{author?.name ?? "Someone"}</strong>{" "}
                                    <span className="text-xs text-muted">
                                        {timeAgo(c.createdAt)}
                                        {c.editedAt && " · edited"}
                                    </span>
                                </span>
                                {editing === c.id ? (
                                    <form
                                        className="flex flex-col gap-2"
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (draft.trim()) edit.mutate({ id: c.id, body: draft });
                                        }}
                                    >
                                        <Textarea rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Edit comment" />
                                        <div className="flex gap-2">
                                            <Button type="submit" variant="primary" disabled={edit.isPending}>
                                                Save
                                            </Button>
                                            <Button onClick={() => setEditing(null)}>Cancel</Button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <span className="whitespace-pre-wrap">{c.body}</span>
                                        {(mine || moderator) && !readOnly && (
                                            <span className="flex gap-3 text-xs">
                                                {mine && (
                                                    <button
                                                        type="button"
                                                        className="min-h-8 text-muted underline hover:text-ink"
                                                        onClick={() => {
                                                            setEditing(c.id);
                                                            setDraft(c.body);
                                                        }}
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    className="min-h-8 text-muted underline hover:text-ink"
                                                    onClick={() => {
                                                        if (confirm("Delete this comment?")) remove.mutate(c.id);
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </span>
                                        )}
                                    </>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
            {!readOnly && (
                <form
                    className="flex flex-col gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (text.trim()) post.mutate(text);
                    }}
                >
                    <Textarea
                        rows={2}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        aria-label="Write a comment"
                        placeholder="Write a comment"
                    />
                    <Button type="submit" variant="primary" className="self-end" disabled={post.isPending || !text.trim()}>
                        Add comment
                    </Button>
                </form>
            )}
        </section>
    );
}