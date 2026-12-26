import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  QUESTIONS,
  RESULTS,
  computeCounts,
  computeResult,
  computeScores,
  computeSeverity,
  planSignupUrl,
  severityBand,
  type DepletionType,
  type SeverityBand,
} from "@/lib/quiz-data";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "take the quiz — which dad are you" },
      {
        name: "description",
        content: "eleven questions. 3 minutes. find your depletion type.",
      },
      { name: "robots", content: "noindex" },
      { name: "theme-color", content: "#fff7ed" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/quiz") }],
  }),
  component: QuizRoute,
});

type Step = number | "result";

function QuizRoute() {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() =>
    new Array(QUESTIONS.length).fill(undefined),
  );
  const [step, setStep] = useState<Step>(0);

  const selectAnswer = useCallback((qi: number, optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[qi] = optionIndex;
      return next;
    });
    if (qi < QUESTIONS.length - 1) setStep(qi + 1);
    else {
      setStep("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const goBack = useCallback(() => {
    setStep((s) => {
      if (s === "result") return QUESTIONS.length - 1;
      if (s > 0) return s - 1;
      return s;
    });
  }, []);

  // keyboard number keys for question screens (one per option, up to 5)
  useEffect(() => {
    if (typeof step !== "number") return;
    const count = QUESTIONS[step].options.length;
    const handler = (e: KeyboardEvent) => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= count) selectAnswer(step, n - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [step, selectAnswer]);

  const reset = () => {
    setAnswers(new Array(QUESTIONS.length).fill(undefined));
    setStep(0);
  };

  const result = useMemo(() => {
    if (step !== "result") return null;
    const scores = computeScores(answers);
    return {
      type: computeResult(scores, computeCounts(answers)),
      band: severityBand(computeSeverity(scores)),
    };
  }, [step, answers]);

  const progress = useMemo(() => {
    if (step === "result") return 1;
    return step / QUESTIONS.length;
  }, [step]);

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

        {result && (
          <ResultScreen
            key={`r-${result.type}`}
            type={result.type}
            band={result.band}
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
    typeof step === "number" ? `question ${step + 1} of ${QUESTIONS.length}` : "your diagnosis";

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
        className="brand-heading rise rise-1 text-2xl leading-[1.15] sm:text-5xl"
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

function ResultScreen({
  type,
  band,
  onRetake,
}: {
  type: DepletionType;
  band: SeverityBand;
  onRetake: () => void;
}) {
  const r = RESULTS[type];
  const [copied, setCopied] = useState(false);

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(r.shareLine);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <section>
      <p className="rise rise-1 brand-label text-base">your diagnosis</p>
      <h1 className="rise rise-2 brand-heading mt-3 text-5xl leading-none text-accent sm:text-7xl">
        {r.name}
      </h1>
      <p
        className="rise rise-3 mt-5 text-xl font-bold leading-snug tracking-tight text-foreground sm:text-3xl"
        style={{ textWrap: "balance" } as React.CSSProperties}
      >
        {r.headline}
      </p>
      <p className="rise rise-3 mt-6 inline-block rounded-full border-2 border-border bg-[#f97316] px-4 py-1 text-sm font-bold text-foreground">
        depletion level: {band.label}
      </p>

      <div className="rise rise-4 mt-12 space-y-12">
        <Block label="what's happening">
          <p className="text-base leading-relaxed text-foreground/90 sm:text-lg">
            {r.whatsHappening}
          </p>
        </Block>

        <Block label="the #1 mistake your type makes">
          <p className="text-base leading-relaxed text-foreground/90 sm:text-lg">{r.mistake}</p>
        </Block>

        <Block label="start today · 3 daily non-negotiables">
          <ul className="mt-2 space-y-5">
            {r.protocol.map((line, i) => (
              <li key={i} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border-2 border-border bg-[#f97316] text-sm font-bold"
                >
                  {i + 1}
                </span>
                <span className="flex-1 text-base leading-relaxed text-foreground/90 sm:text-lg">
                  {line}
                </span>
              </li>
            ))}
          </ul>
        </Block>

        {/* The type and the three habits are free on this screen. The day-by-day PDF is
            what a Dad trades his email for, and Followrs collects it and sends the plan. */}
        <div className="brand-card p-6 sm:p-8">
          <p className="brand-label text-base">the full plan, free</p>
          <p className="brand-heading mt-2 text-2xl leading-tight sm:text-3xl">
            the 14-day rebuild for {r.name}.
          </p>
          <p className="mt-4 text-base leading-relaxed text-foreground/90">
            an eight-page pdf. what to do on each of the fourteen days, and a box to tick every
            night. put in your email on the next page and it's yours.
          </p>
          <a
            href={planSignupUrl(type)}
            target="_blank"
            rel="noopener noreferrer"
            className="brand-btn mt-6 w-full sm:w-auto"
          >
            <span>email me the plan</span>
            <span aria-hidden="true" className="cta-arrow">
              →
            </span>
          </a>
        </div>

        <div className="brand-card p-6 sm:p-8">
          <p className="brand-label text-base">share this</p>
          <p className="brand-heading mt-2 text-2xl leading-tight sm:text-3xl">{r.shareLine}</p>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <button type="button" onClick={copyShare} className="brand-btn-outline">
              <span>{copied ? "copied" : "copy share line"}</span>
              <span aria-hidden="true" className="cta-arrow">
                →
              </span>
            </button>
            <button type="button" onClick={onRetake} className="brand-btn-outline">
              retake
            </button>
          </div>
        </div>
      </div>
    </section>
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
