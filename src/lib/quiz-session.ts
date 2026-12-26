import type { DepletionType } from "@/lib/quiz-data";

// A Dad's answers live in the tab, so refreshing or pressing back doesn't lose
// them. His type stays in the browser, so /plan can put his plan first when he
// comes back from Followrs. Storage can be blocked, and the quiz works without it.
const ANSWERS_KEY = "wday-answers";
const TYPE_KEY = "wday-type";
const TYPES: readonly string[] = ["ghost", "engine", "bouncer", "sleeper"];

export type Answers = (number | undefined)[];

export function loadAnswers(length: number): Answers {
  const empty: Answers = new Array(length).fill(undefined);
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(ANSWERS_KEY) ?? "null");
    if (!Array.isArray(saved) || saved.length !== length) return empty;
    return saved.map((a) => (typeof a === "number" ? a : undefined));
  } catch {
    return empty;
  }
}

export function saveAnswers(answers: Answers) {
  try {
    sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(answers));
  } catch {
    // storage is blocked
  }
}

export function loadType(): DepletionType | null {
  try {
    const saved = localStorage.getItem(TYPE_KEY);
    return saved && TYPES.includes(saved) ? (saved as DepletionType) : null;
  } catch {
    return null;
  }
}

export function saveType(type: DepletionType | null) {
  try {
    if (type) localStorage.setItem(TYPE_KEY, type);
    else localStorage.removeItem(TYPE_KEY);
  } catch {
    // storage is blocked
  }
}
