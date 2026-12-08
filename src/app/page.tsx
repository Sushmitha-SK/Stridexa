import { auth } from "@clerk/nextjs/server";
import { Bricolage_Grotesque } from "next/font/google";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FeatureBands } from "@/features/landing/feature-bands";
import { HeroBoard } from "@/features/landing/hero-board";
import { Logo } from "@/components/ui/logo";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });

const primary =
  "inline-flex min-h-12 items-center rounded-lg bg-accent px-6 text-base font-semibold text-accent-ink transition duration-200 hover:opacity-90 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98]";
const secondary =
  "inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-6 text-base font-medium transition duration-200 hover:bg-accent-soft motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98]";

export default async function Landing() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <div className={display.variable}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 bg-transparent backdrop-blur-md motion-safe:animate-drop">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label="STRIDEXA home">
            <Logo />
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
            <a
              href="#features"
              className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-muted transition-colors hover:text-ink sm:inline-flex"
            >
              Features
            </a>
            <Link
              href="/sign-in"
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-accent-soft"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="hidden min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition duration-200 hover:opacity-90 motion-safe:hover:-translate-y-0.5 sm:inline-flex"
            >
              Create a workspace
            </Link>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="relative isolate -mt-16 overflow-hidden bg-linear-to-b from-accent-soft via-bg to-bg">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-128 bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklab,var(--accent)_18%,transparent),transparent)] motion-safe:animate-glow"
          />

          <div className="mx-auto max-w-6xl px-5 pt-30 pb-20 md:pt-40">
            <h1 className="font-display max-w-3xl text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl md:text-7xl motion-safe:animate-rise">
              Move work forward, together.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted motion-safe:animate-rise motion-safe:[animation-delay:120ms]">
              STRIDEXA is a calm workspace for planning projects, dragging tasks across a board and
              seeing what changed since yesterday. Start on your own and invite your team when
              you&apos;re ready.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 motion-safe:animate-rise motion-safe:[animation-delay:240ms]">
              <Link href="/sign-up" className={primary}>
                Create a workspace
              </Link>
              <a href="#features" className={secondary}>
                See what&apos;s inside
              </a>
            </div>

            <div className="mt-16 md:mt-20 motion-safe:animate-rise-lg motion-safe:[animation-delay:380ms]">
              <HeroBoard />
            </div>
          </div>
        </section>

        <FeatureBands />

        <section aria-labelledby="cta-title" className="px-5 pb-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-3xl bg-accent px-6 py-14 text-accent-ink motion-safe:reveal-scale md:flex-row md:items-center md:justify-between md:px-12">
            <div className="max-w-xl">
              <h2 id="cta-title" className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                Start in a personal workspace.
              </h2>
              <p className="mt-3 text-lg opacity-90">
                Create a workspace, add a project, and invite your team from settings when you&apos;re
                ready.
              </p>
            </div>
            <Link
              href="/sign-up"
              className="inline-flex min-h-12 shrink-0 items-center rounded-lg bg-accent-ink px-6 text-base font-semibold text-accent transition duration-200 hover:opacity-90 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98]"
            >
              Create a workspace
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line motion-safe:reveal">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <Logo className="text-base text-ink" />
            <p>Plan projects, move work across a board and keep your team in sync.</p>
          </div>

          <span className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
            <p>&copy; {new Date().getFullYear()} STRIDEXA. All rights reserved.</p>
          </span>
        </div>
      </footer>
    </div>
  );
}