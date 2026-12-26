import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Which Dad Are You — find your dad type in 3 minutes" },
      {
        name: "description",
        content:
          "free 3-minute quiz that shows which kind of dad you are right now, with a 14-day plan to start rebuilding.",
      },
      { property: "og:title", content: "Which Dad Are You" },
      {
        property: "og:description",
        content: "find out which dad you are in 3 minutes. get a 14-day rebuild protocol.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absoluteUrl("/") },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#fff7ed" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/") }],
  }),
  component: Landing,
});

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="brand-heading text-3xl sm:text-5xl">{children}</h2>
);

const PrimaryCTA = ({
  children,
  href = "/quiz",
  className = "",
}: {
  children: React.ReactNode;
  href?: string;
  className?: string;
}) => (
  <a href={href} className={`brand-btn ${className}`}>
    <span>{children}</span>
    <span aria-hidden="true" className="cta-arrow text-lg">
      →
    </span>
  </a>
);

function Landing() {
  return (
    <main className="relative min-h-screen bg-background text-foreground">
      {/* HERO */}
      <section
        id="hero"
        className="mx-auto max-w-4xl px-5 pb-16 pt-8 text-center sm:px-8 sm:pb-24 sm:pt-14"
      >
        <a href="https://www.dadsfirststep.com" className="inline-block">
          <img
            src="/brand/logo-light.svg"
            alt="Dad's First Step"
            width={798}
            height={498}
            className="h-20 w-auto sm:h-28"
          />
        </a>

        <p className="brand-label rise rise-1 mt-6 text-lg">which dad are you?</p>

        <h1 className="brand-heading rise rise-2 mt-2 text-4xl leading-[1.05] sm:text-6xl">
          the <span className="text-accent">Dad</span> you want to be is still in there.
        </h1>

        <p className="rise rise-3 mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
          find out which kind of depleted you are, and get a 14-day plan to start rebuilding. three
          minutes, eleven questions.
        </p>

        <div className="rise rise-4 mt-8 flex flex-col items-center gap-4">
          <PrimaryCTA className="w-full sm:w-auto">show me what's draining me</PrimaryCTA>
          <span className="text-base text-muted-foreground">
            free. see your result right away. we only ask for your email if you want the 14-day
            plan.
          </span>
        </div>
      </section>

      {/* WHAT YOU WALK AWAY WITH */}
      <section className="bg-card">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <SectionTitle>what you walk away with</SectionTitle>

          <p className="mt-6 max-w-2xl text-xl leading-snug text-foreground sm:text-2xl">
            in three minutes, you'll know what's actually draining you. that's more than most dads
            ever stop to find out.
          </p>

          <ul className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              {
                lead: "your depletion type.",
                body: "one of four. the specific way you're getting worn down, named, so you can stop wondering what's wrong with you.",
              },
              {
                lead: "the one mistake keeping you stuck.",
                body: "the move your type makes on repeat that quietly keeps the tank empty.",
              },
              {
                lead: "a 14-day rebuild.",
                body: 'three small daily habits, added one at a time and built for your type. not "sleep more, drink water." the actual first steps back.',
              },
            ].map((item, i) => (
              <li key={i} className="brand-card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-border bg-[#f97316] font-bold">
                  {i + 1}
                </span>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                  <span className="font-bold text-foreground">{item.lead}</span> {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section>
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <SectionTitle>how it works</SectionTitle>

          <ul className="mt-10 space-y-5 text-lg sm:text-xl">
            {[
              "answer eleven honest questions. real moments from a real day, not a personality test.",
              "see your type and your first step right away. add your email to get the 14-day plan.",
              "run the fourteen days. notice what changes.",
            ].map((t, i) => (
              <li key={i} className="flex gap-4 text-foreground">
                <span
                  aria-hidden="true"
                  className="mt-2.5 block h-3 w-3 flex-shrink-0 rounded-full bg-[#f97316]"
                />
                <span>{t}</span>
              </li>
            ))}
          </ul>

          <p className="mt-10 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            no overhauling your whole life. a few minutes a day, starting with one habit.
          </p>
        </div>
      </section>

      {/* WHO THIS IS FOR */}
      <section className="bg-card">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <SectionTitle>who this is for</SectionTitle>

          <ul className="mt-10 space-y-5 text-lg sm:text-xl">
            {[
              "dads running on fumes who can't remember the last time they felt sharp.",
              "dads who've been telling themselves \"next week i'll get it together\" for about a year of next weeks.",
              "dads who don't want therapy or another podcast. they want to know what's wrong and what to do monday morning.",
            ].map((t, i) => (
              <li key={i} className="flex gap-4 text-foreground">
                <span
                  aria-hidden="true"
                  className="mt-2.5 block h-3 w-3 flex-shrink-0 rounded-full bg-[#f97316]"
                />
                <span>{t}</span>
              </li>
            ))}
          </ul>

          <hr className="my-10 border-t-2 border-border/15" />

          <p className="text-base text-muted-foreground sm:text-lg">
            <span className="font-medium text-foreground">not for:</span> dads looking for
            validation, or one more thing to listen to instead of doing the thing.
          </p>
        </div>
      </section>

      {/* WHY THIS EXISTS */}
      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <SectionTitle>why this exists</SectionTitle>

          <div className="mt-10 max-w-3xl space-y-5 text-xl leading-snug sm:text-2xl">
            <p>i built this because i needed it.</p>
            <p className="border-l-4 border-[#f97316] pl-5 font-bold">
              most dad advice is written for moms, or by people who've never been this specific kind
              of tired.
            </p>
            <p>
              this is the thing i wish someone had handed me at 11pm, when i looked in the mirror
              and didn't know the guy looking back.
            </p>
            <p>
              no guru. no program. just a Dad who's been in the hole, handing you what helped him
              climb out.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section>
        <div className="mx-auto max-w-5xl px-5 py-16 text-center sm:px-8 sm:py-24">
          <p className="brand-label text-lg">find out what's draining you</p>
          <h2 className="brand-heading mx-auto mt-3 max-w-3xl text-3xl leading-tight sm:text-5xl">
            three minutes from now, you'll know what's draining you and what to do first.
          </h2>
          <div className="mt-10 flex justify-center">
            <PrimaryCTA className="w-full sm:w-auto">show me my type</PrimaryCTA>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            free. your results the moment you finish.
          </p>
        </div>
      </section>
      {/* FOOTER */}
      <footer className="bg-foreground px-5 pb-32 pt-12 text-center text-background sm:pb-14">
        <a href="https://www.dadsfirststep.com" className="inline-block">
          <img
            src="/brand/logo-dark.svg"
            alt="Dad's First Step"
            width={913}
            height={523}
            className="h-20 w-auto"
          />
        </a>
        <p className="mt-5 text-base">made by joe. a Dad figuring it out, same as you.</p>
        <a
          href="https://www.dadsfirststep.com"
          className="mt-3 inline-block py-2 font-bold text-[#fb923c] underline underline-offset-4"
        >
          more help for dads at dadsfirststep.com
        </a>
      </footer>

      {/* STICKY MOBILE CTA */}
      <StickyMobileBar />
    </main>
  );
}

/** Phone-only button that appears once the hero, which has the same button, is scrolled away. */
function StickyMobileBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-background px-4 pb-4 pt-3 md:hidden">
      <div className="mx-auto max-w-5xl">
        <a href="/quiz" className="brand-btn w-full">
          <span>show me what's draining me</span>
          <span aria-hidden="true" className="cta-arrow">
            →
          </span>
        </a>
      </div>
    </div>
  );
}
