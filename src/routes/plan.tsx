import { createFileRoute, Link } from "@tanstack/react-router";

import { RESULTS, protocolPdfPath, type DepletionType } from "@/lib/quiz-data";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "your 14-day plan — which dad are you" },
      { name: "description", content: "the 14-day rebuild, one plan for each depletion type." },
      { name: "robots", content: "noindex" },
      { name: "theme-color", content: "#fafafa" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/plan") }],
  }),
  component: Plan,
});

const TYPES: DepletionType[] = ["ghost", "engine", "bouncer", "sleeper"];

/** Where Followrs sends a Dad after he signs up. It can't pass his type along, so all four are here. */
function Plan() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
          your 14-day plan
        </p>
        <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">
          pick your type. start with day 1.
        </h1>
        <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
          each plan is an eight-page pdf. save it to your phone or print it.
        </p>

        <ul className="mt-10 space-y-4">
          {TYPES.map((type) => (
            <li key={type}>
              <a
                href={protocolPdfPath(type)}
                className="group flex items-center justify-between gap-4 rounded-md border border-border bg-card p-6 transition-colors hover:border-foreground"
              >
                <span>
                  <span className="block text-xl font-semibold tracking-[-0.02em]">
                    {RESULTS[type].name}
                  </span>
                  <span className="mt-1 block text-base text-muted-foreground">
                    {RESULTS[type].headline}
                  </span>
                </span>
                <span className="flex-shrink-0 text-sm font-medium">open pdf →</span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-base text-muted-foreground">
          don't know your type?{" "}
          <Link to="/quiz" className="text-foreground underline underline-offset-4">
            take the 3-minute quiz
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
