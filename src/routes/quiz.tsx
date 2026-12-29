import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { countStep } from "@/lib/analytics";
import {
  QUESTIONS,
  RESULTS,
  STEADY_RESULT,
  computeOutcome,
  computeRunnerUp,
  nightsFrom,
  pairLine,
  planSignupUrl,
  type DepletionType,
  type Nights,
} from "@/lib/quiz-data";
import { loadAnswers, saveAnswers, saveType, type Answers } from "@/lib/quiz-session";
import { SITE_URL, absoluteUrl } from "@/lib/site";

type Step = number | "result";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** Set when answering moved the Dad here, so the history entry before this one is the previous question. */
    fromAnswer?: boolean;
  }
}

/** The step lives in the URL (?q=3, ?q=result) so the phone's back button moves between questions. */
function parseStep(q: unknown): Step | undefined {
  if (q === "result") return "result";
  const n = Number(q);
  return Number.isInteger(n) && n >= 1 && n <= QUESTIONS.length ? n : undefined;
}

export const Route = createFileRoute("/quiz")({
  validateSearch: (search: Record<string, unknown>): { q?: Step } => {
    const q = parseStep(search.q);
    return q === undefined ? {} : { q };
  },
  head: () => ({
    meta: [
      { title: "take the quiz — which dad are you" },
      {
        name: "description",
        content: "seven questions, about two minutes. find out which dad you are right now.",
      },
      { name: "robots", content: "noindex" },
      { name: "theme-color", content: "#fff7ed" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/quiz") }],
  }),
  component: QuizRoute,
});

// Taps this soon after a new question appears are the tail of a double tap.
const DOUBLE_TAP_MS = 400;

const emptyAnswers = (): Answers => new Array(QUESTIONS.length).fill(undefined);

function QuizRoute() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/quiz" });
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(emptyAnswers);
  const [loaded, setLoaded] = useState(false);
  const shownAt = useRef(0);
  const firstStep = useRef(true);

  // zero-based question index, or "result"
  const step: Step = q === "result" ? "result" : (q ?? 1) - 1;

  useEffect(() => {
    setAnswers(loadAnswers(QUESTIONS.length));
    setLoaded(true);
  }, []);

  // A link or an old history entry can point past the first unanswered question.
  useEffect(() => {
    if (!loaded) return;
    const firstOpen = answers.findIndex((a) => a === undefined);
    if (firstOpen === -1) return;
    if (step === "result" || step > firstOpen) {
      navigate({ search: { q: firstOpen + 1 }, replace: true });
    }
  }, [loaded, answers, step, navigate]);

  // Start every screen at the top, and tell screen readers about the new heading.
  useEffect(() => {
    shownAt.current = Date.now();
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (typeof step === "number") countStep(`/quiz/question-${step + 1}`);
  }, [step]);

  const selectAnswer = useCallback(
    (qi: number, optionIndex: number) => {
      if (!loaded || Date.now() - shownAt.current < DOUBLE_TAP_MS) return;
      const next = [...answers];
      next[qi] = optionIndex;
      setAnswers(next);
      saveAnswers(next);
      navigate({
        search: { q: qi < QUESTIONS.length - 1 ? qi + 2 : "result" },
        state: { fromAnswer: true },
      });
    },
    [answers, loaded, navigate],
  );

  const goBack = useCallback(() => {
    if (router.history.location.state.fromAnswer) router.history.back();
    else {
      // He opened this step directly, so the entry before it could be another page.
      const previous = step === "result" ? QUESTIONS.length : step;
      navigate({ search: { q: previous }, replace: true });
    }
  }, [navigate, router, step]);

  // keyboard number keys for question screens (one per option)
  useEffect(() => {
    if (typeof step !== "number") return;
    const count = QUESTIONS[step].options.length;
    const handler = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= count) selectAnswer(step, n - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [step, selectAnswer]);

  const reset = () => {
    const empty = emptyAnswers();
    setAnswers(empty);
    saveAnswers(empty);
    navigate({ search: { q: 1 } });
  };

  const result = useMemo(() => {
    if (step !== "result" || answers.includes(undefined)) return null;
    const outcome = computeOutcome(answers);
    return {
      outcome,
      runnerUp: outcome === "steady" ? null : computeRunnerUp(answers, outcome),
      nights: nightsFrom(answers),
    };
  }, [step, answers]);

  const outcome = result?.outcome;
  useEffect(() => {
    if (!outcome) return;
    saveType(outcome === "steady" ? null : outcome);
    countStep(`/quiz/result/${outcome}`);
  }, [outcome]);

  const progress = step === "result" ? 1 : step / QUESTIONS.length;

  return (
    <main className="relative min-h-screen bg-background text-foreground">
      <QuizHeader step={step} progress={progress} canGoBack={step !== 0} onBack={goBack} />

      <div className="mx-auto max-w-2xl px-5 pb-24 pt-8 sm:px-8 sm:pb-32 sm:pt-14">
        {typeof step === "number" && (
          <QuestionScreen
            key={`q-${step}`}
            index={step}
            selected={answers[step]}
            onSelect={(i) => selectAnswer(step, i)}
          />
        )}

        {result?.outcome === "steady" && <SteadyScreen nights={result.nights} onRetake={reset} />}
        {result && result.outcome !== "steady" && (
          <ResultScreen
            type={result.outcome}
            runnerUp={result.runnerUp}
            nights={result.nights}
            onRetake={reset}
          />
        )}
      </div>
    </main>
  );
}

function QuizHeader({
  step,
  progress,
  canGoBack,
  onBack,
}: {
  step: Step;
  progress: number;
  canGoBack: boolean;
  onBack: () => void;
}) {
  const label =
    typeof step === "number" ? `question ${step + 1} of ${QUESTIONS.length}` : "your result";

  return (
    <header className="sticky top-0 z-30 bg-background">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-3 sm:px-8">
        <Link to="/" aria-label="back to the quiz start page">
          <img
            src="/brand/logo-light.svg"
            alt="Dad's First Step"
            width={798}
            height={498}
            className="h-11 w-auto"
          />
        </Link>
        <span className="text-sm font-bold text-muted-foreground">{label}</span>
      </div>
      <div className="h-2 w-full border-y-2 border-border bg-card box-content">
        <div
          className="h-full bg-[#f97316] transition-[width] duration-500 ease-out"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      {canGoBack && (
        <div className="mx-auto max-w-2xl px-5 pt-3 sm:px-8">
          <button
            type="button"
            onClick={onBack}
            className="py-2 text-base font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            ← back
          </button>
        </div>
      )}
    </header>
  );
}

function QuestionScreen({
  index,
  selected,
  onSelect,
}: {
  index: number;
  selected: number | undefined;
  onSelect: (i: number) => void;
}) {
  const q = QUESTIONS[index];
  return (
    <section>
      <h1
        tabIndex={-1}
        className="brand-heading rise rise-1 outline-none text-2xl leading-[1.15] sm:text-5xl"
        style={{ textWrap: "balance" } as React.CSSProperties}
      >
        {q.prompt}
      </h1>

      <ul className="rise rise-2 mt-6 space-y-3 sm:mt-8 sm:space-y-4">
        {q.options.map((opt, i) => {
          const isSelected = selected === i;
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={isSelected}
                className={`brand-option flex w-full items-center gap-4 px-4 py-3 text-left sm:px-6 sm:py-5 ${
                  isSelected ? "bg-[#ffedd5]" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border-2 border-border text-sm font-bold ${
                    isSelected ? "bg-[#f97316]" : "bg-background"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="flex-1 text-base font-medium leading-snug text-foreground sm:text-lg">
                  {opt.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ResultHeading({
  label,
  name,
  headline,
}: {
  label: string;
  name: string;
  headline: string;
}) {
  return (
    <>
      <p className="rise rise-1 brand-label text-base">{label}</p>
      <h1
        tabIndex={-1}
        className="rise rise-2 brand-heading mt-3 text-5xl leading-none text-accent outline-none sm:text-7xl"
      >
        {name}
      </h1>
      <p
        className="rise rise-3 mt-5 text-xl font-bold leading-snug tracking-tight text-foreground sm:text-3xl"
        style={{ textWrap: "balance" } as React.CSSProperties}
      >
        {headline}
      </p>
    </>
  );
}

const bodyText = "text-base leading-relaxed text-foreground/90 sm:text-lg";

function ResultScreen({
  type,
  runnerUp,
  nights,
  onRetake,
}: {
  type: DepletionType;
  runnerUp: DepletionType | null;
  nights: Nights;
  onRetake: () => void;
}) {
  const r = RESULTS[type];

  return (
    <section>
      <ResultHeading label="your type" name={r.name} headline={r.headline} />

      <div className="rise rise-4 mt-10 space-y-10">
        <Block label="what you might not see">
          <div className="space-y-4">
            {r.insight.map((p) => (
              <p key={p} className={bodyText}>
                {p}
              </p>
            ))}
            {runnerUp && (
              <p className={bodyText}>
                <span className="font-bold text-foreground">
                  you've also got some of {RESULTS[runnerUp].name} in you.
                </span>{" "}
                {pairLine(type, runnerUp)}
              </p>
            )}
          </div>
        </Block>

        {/* One habit, because that is how the 14-day plan starts. All three on day 1 is
            what the plan warns against. */}
        <Block label="do this first">
          <p className={bodyText}>{r.firstStep[nights] ?? r.firstStep.quiet}</p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            two more habits join on day 4 and day 8. the 14-day plan shows you when and how.
          </p>
        </Block>

        {/* Followrs collects the email and sends the plan. */}
        <div className="brand-card p-6 sm:p-8">
          <p className="brand-label text-base">the full plan, free</p>
          <p className="brand-heading mt-2 text-2xl leading-tight sm:text-3xl">
            the 14-day rebuild for {r.name}.
          </p>
          <p className="mt-4 text-base leading-relaxed text-foreground/90">
            an eight-page pdf that starts with the step above. what to do on each of the fourteen
            days, and a box to tick every night. put in your email on the next page and it's yours.
          </p>
          <a
            href={planSignupUrl(type)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => countStep(`/quiz/get-plan/${type}`)}
            className="brand-btn mt-6 w-full sm:w-auto"
          >
            <span>get my 14-day plan</span>
            <span aria-hidden="true" className="cta-arrow">
              →
            </span>
          </a>
        </div>

        <ShareCard
          shareLine={r.shareLine}
          button="share the quiz"
          primary={false}
          onRetake={onRetake}
        />
        <HelpNote bouncer={type === "bouncer" || runnerUp === "bouncer"} baby={nights === "baby"} />
      </div>
    </section>
  );
}

function SteadyScreen({ nights, onRetake }: { nights: Nights; onRetake: () => void }) {
  const r = STEADY_RESULT;
  return (
    <section>
      <ResultHeading label="your result" name={r.name} headline={r.headline} />
      <div className="rise rise-4 mt-10 space-y-10">
        <Block label="what you might not see">
          <p className={bodyText}>{r.insight}</p>
        </Block>
        <Block label="do this first">
          <p className={bodyText}>{r.firstStep}</p>
        </Block>
        <ShareCard
          shareLine={r.shareLine}
          button="send the quiz to another dad"
          primary
          onRetake={onRetake}
        />
        <HelpNote baby={nights === "baby"} />
      </div>
    </section>
  );
}

/** Opens the phone's share sheet where there is one, and copies the line and link elsewhere. */
function ShareCard({
  shareLine,
  button,
  primary,
  onRetake,
}: {
  shareLine: string;
  button: string;
  primary: boolean;
  onRetake: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const url = absoluteUrl("/");

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareLine, url });
        return;
      } catch (error) {
        // He closed the share sheet.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareLine} ${url}`);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2500);
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="brand-card p-6 sm:p-8">
      <p className="brand-label text-base">share this</p>
      <p className="brand-heading mt-2 text-2xl leading-tight sm:text-3xl">{shareLine}</p>
      <p className="mt-2 text-base text-muted-foreground">{SITE_URL.replace("https://", "")}</p>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row">
        <button
          type="button"
          onClick={share}
          className={primary ? "brand-btn" : "brand-btn-outline"}
        >
          {status === "copied" ? "copied, link included" : button}
        </button>
        <button type="button" onClick={onRetake} className="brand-btn-outline">
          retake
        </button>
      </div>
      <p role="status" className="mt-4 text-base text-foreground empty:hidden">
        {status === "failed" ? "that didn't copy. press and hold the link above instead." : ""}
      </p>
    </div>
  );
}

const HelpLine = ({ tel, children }: { tel: string; children: React.ReactNode }) => (
  <a
    href={`tel:${tel}`}
    className="whitespace-nowrap font-bold text-foreground underline underline-offset-4"
  >
    {children}
  </a>
);

/**
 * Numbers were checked on 2026-12-29: Postpartum Support International
 * (postpartum.net/get-help/help-for-dads) and Childhelp (kidshealth.org/en/parents/child-abuse.html).
 */
function HelpNote({ bouncer = false, baby = false }: { bouncer?: boolean; baby?: boolean }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
      <p>
        this quiz isn't a medical test. if you've felt low, angry or numb most days for two weeks,
        tell your doctor. if you're thinking about hurting yourself, call or text{" "}
        <HelpLine tel="988">988</HelpLine> any time, day or night, in the US.
      </p>
      {bouncer && (
        <p>
          if you're ever worried you might hurt your kid, get them somewhere safe, step away, and
          call or text Childhelp at <HelpLine tel="+18004224453">800-422-4453</HelpLine>. it's there
          for parents too, not just for reporting someone.
        </p>
      )}
      {baby && (
        <p>
          about 1 in 10 new dads gets depressed, and in men it can look like anger or working all
          the time. Postpartum Support International helps dads too: call or text{" "}
          <HelpLine tel="+18009444773">800-944-4773</HelpLine>, leave a message, and a volunteer
          gets back to you.
        </p>
      )}
    </div>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="brand-heading text-2xl sm:text-3xl">{label}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}
