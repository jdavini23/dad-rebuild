import { createFileRoute, Link } from "@tanstack/react-router";

import { useEffect, useState } from "react";

import { RESULTS, protocolPdfPath, type DepletionType } from "@/lib/quiz-data";
import { loadType } from "@/lib/quiz-session";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "your 14-day plan — which dad are you" },
      { name: "description", content: "the 14-day rebuild, one plan for each depletion type." },
      { name: "robots", content: "noindex" },
      { name: "theme-color", content: "#fff7ed" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/plan") }],
  }),
  component: Plan,
});

const TYPES: DepletionType[] = ["ghost", "engine", "bouncer", "sleeper"];

/** Where Followrs sends a Dad after he signs up. It can't pass his type along, so all
 *  four are here. If he took the quiz in this browser, his own plan comes first. */
function Plan() {
  const [mine, setMine] = useState<DepletionType | null>(null);
  useEffect(() => setMine(loadType()), []);
  const types = mine ? [mine, ...TYPES.filter((t) => t !== mine)] : TYPES;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10 sm:px-8 sm:pt-16">
        <img
          src="/brand/logo-light.svg"
          alt="Dad's First Step"
          width={798}
          height={498}
          className="mb-10 h-20 w-auto"
        />
        <p className="brand-label text-base">your 14-day plan</p>
        <h1 className="brand-heading mt-2 text-4xl leading-tight sm:text-5xl">
          {mine ? `${RESULTS[mine].name}. start with day 1.` : "pick your type. start with day 1."}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
          each plan is an eight-page pdf. save it to your phone or print it.
        </p>

        <ul className="mt-10 space-y-4">
          {types.map((type) => (
            <li key={type}>
              <a
                href={protocolPdfPath(type)}
                className={`brand-option flex items-center justify-between gap-4 p-5 sm:p-6 ${
                  type === mine ? "bg-[#ffedd5]" : ""
                }`}
              >
                <span>
                  {type === mine && <span className="brand-label block text-sm">your type</span>}
                  <span className="brand-heading block text-2xl">{RESULTS[type].name}</span>
                  <span className="mt-1 block text-base text-muted-foreground">
                    {RESULTS[type].headline}
                  </span>
                </span>
                <span className="flex-shrink-0 font-bold text-[#c2410c]">open pdf →</span>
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
