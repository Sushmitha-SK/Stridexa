import { SignUp } from "@clerk/nextjs";
import { Bricolage_Grotesque } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });

const points = [
    "Create a personal workspace in seconds",
    "Add a project and drag tasks across a board",
    "Invite your team from settings when you're ready",
];

export default function Page() {
    return (
        <div className={`${display.variable} grid min-h-dvh lg:grid-cols-2`}>
            <aside className="relative isolate hidden flex-col justify-between overflow-hidden border-r border-line bg-linear-to-b from-[color-mix(in_oklab,var(--accent)_24%,var(--bg))] via-[color-mix(in_oklab,var(--accent)_14%,var(--bg))] to-[color-mix(in_oklab,var(--accent)_8%,var(--bg))] p-12 lg:flex">
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-128 bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklab,var(--accent)_32%,transparent),transparent)] motion-safe:animate-glow"
                />

                <Link href="/" aria-label="STRIDEXA home" className="w-fit">
                    <Logo />
                </Link>

                <div className="max-w-md">
                    <h1 className="font-display text-5xl leading-[1.05] font-semibold tracking-tight text-balance text-ink motion-safe:animate-rise">
                        Move work forward, together.
                    </h1>
                    <ul className="mt-8 space-y-4 text-lg motion-safe:animate-rise motion-safe:[animation-delay:120ms]">
                        {points.map((p) => (
                            <li key={p} className="flex items-start gap-3">
                                <span
                                    aria-hidden
                                    className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-ink"
                                >
                                    ✓
                                </span>
                                <span className="text-ink/80">{p}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="text-sm text-ink/70">
                    &copy; {new Date().getFullYear()} STRIDEXA. All rights reserved.
                </p>
            </aside>

            <main className="flex flex-col bg-bg">
                <div className="flex h-16 items-center justify-between px-5 sm:px-8">
                    <Link href="/" aria-label="STRIDEXA home" className="lg:invisible">
                        <Logo />
                    </Link>
                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted transition-colors hover:text-ink"
                    >
                        &larr; Back to home
                    </Link>
                </div>

                <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
                    <div className="w-full max-w-md motion-safe:animate-rise">
                        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">
                            Create your workspace
                        </h2>
                        <p className="mt-2 mb-6 text-muted">
                            Sign up to start planning your first project.
                        </p>

                        <SignUp
                            appearance={{
                                variables: {
                                    colorPrimary: "var(--accent)",
                                    colorBackground: "var(--surface)",
                                    colorForeground: "var(--ink)",
                                    colorMutedForeground: "var(--muted)",
                                    colorInput: "var(--surface)",
                                    colorInputForeground: "var(--ink)",
                                    colorPrimaryForeground: "var(--accent-ink)",
                                    borderRadius: "0.5rem",
                                    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
                                },
                                elements: {
                                    rootBox: "w-full",
                                    cardBox: "w-full shadow-none",
                                    card: "w-full rounded-2xl border border-line bg-surface p-6 shadow-none",
                                    header: "hidden",
                                    socialButtonsBlockButton:
                                        "border border-line bg-surface hover:bg-accent-soft transition-colors",
                                    formButtonPrimary:
                                        "bg-accent text-accent-ink shadow-none hover:opacity-90 transition",
                                    formFieldInput:
                                        "border border-line bg-surface focus:border-accent",
                                    footerActionLink: "text-accent hover:opacity-90",
                                    dividerLine: "bg-line",
                                },
                            }}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}