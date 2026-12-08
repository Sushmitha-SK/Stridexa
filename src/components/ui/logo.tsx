import { cn } from "@/lib/utils";

/** Three rising bars: the "stride". Colour follows the surrounding text colour. */
export function Logo({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                "font-display inline-flex items-center gap-2 text-lg font-semibold tracking-tight",
                className,
            )}
        >
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                <rect x="1" y="13" width="5" height="8" rx="1.5" fill="currentColor" opacity=".45" />
                <rect x="8.5" y="7" width="5" height="14" rx="1.5" fill="currentColor" opacity=".7" />
                <rect x="16" y="1" width="5" height="20" rx="1.5" fill="currentColor" />
            </svg>
            STRIDEXA
        </span>
    );
}
