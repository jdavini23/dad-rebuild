/** The free offer on Joe's Followrs store that collects the email and delivers /plan. */
const PLAN_SIGNUP_URL = "https://www.followrs.store/thejoedavini/your-14-day-dad-rebuild-plan";

/** Signup link for the full plan, tagged with the type so Followrs can show where signups came from. */
export function planSignupUrl(type: DepletionType): string {
  const params = new URLSearchParams({
    utm_source: "quiz",
    utm_medium: "website",
    utm_content: type,
  });
  return `${PLAN_SIGNUP_URL}?${params}`;
}

export type DepletionType = "ghost" | "engine" | "bouncer" | "sleeper";

// "healthy" options score 0, and enough of them gives the Steady Dad result
// instead of a depletion type. "context" options are not scored at all.
export type OptionType = DepletionType | "healthy" | "context";

/** What nights are like at his house. Picks which version of the first step he sees. */
export type Nights = "baby" | "kid" | "quiet" | "shifts";

export interface QuizOption {
  label: string;
  type: OptionType;
  points: number;
  /** Only on the question about nights. */
  nights?: Nights;
}

export interface QuizQuestion {
  prompt: string;
  options: QuizOption[];
}

// The order of the options is mixed by hand so a Dad can't spot which position
// belongs to which type. Keep it mixed when you edit.
export const QUESTIONS: QuizQuestion[] = [
  {
    prompt: "the evening rush at home is about to start. what's running in your head?",
    options: [
      {
        label: "still working the problems. you never really clock out.",
        type: "engine",
        points: 3,
      },
      { label: "nothing. blank. just get through it.", type: "ghost", points: 3 },
      { label: "already bracing for the noise and the asks.", type: "bouncer", points: 3 },
      { label: "counting the hours until you can lie down.", type: "sleeper", points: 3 },
      { label: "you take a minute, then go in steady.", type: "healthy", points: 0 },
    ],
  },
  {
    prompt: "you just sat down and your kid needs you again. what happens inside you?",
    options: [
      { label: "you feel the snap rising and swallow it.", type: "bouncer", points: 3 },
      { label: "you get up, and you're glad you did.", type: "healthy", points: 0 },
      { label: "you want to, but the tank is empty.", type: "sleeper", points: 2 },
      { label: "you go, but you're somewhere else the whole time.", type: "ghost", points: 2 },
      {
        label: "you're already calculating what it costs you on everything else.",
        type: "engine",
        points: 2,
      },
    ],
  },
  {
    prompt: "it's 9pm and the house is finally quiet. what do you actually do?",
    options: [
      { label: "fight to stay awake, or you're already gone.", type: "sleeper", points: 3 },
      { label: "something that's actually yours, and you enjoy it.", type: "healthy", points: 0 },
      {
        label: "back to work, or the side project. there's always more.",
        type: "engine",
        points: 3,
      },
      { label: "sit on the couch and feel basically nothing.", type: "ghost", points: 3 },
      {
        label: "sit there still wound up. you held it together all day.",
        type: "bouncer",
        points: 2,
      },
    ],
  },
  {
    prompt: "how have you slept the last few weeks?",
    options: [
      { label: "your brain won't stop going through tomorrow.", type: "engine", points: 2 },
      { label: "you lie there tense, replaying the day.", type: "bouncer", points: 2 },
      { label: "you sleep enough, but mornings feel flat.", type: "ghost", points: 2 },
      {
        label: "not enough. you're up late, up early or up with a kid.",
        type: "sleeper",
        points: 3,
      },
      { label: "you sleep fine and wake up okay.", type: "healthy", points: 0 },
    ],
  },
  {
    prompt: "what are nights like at your house?",
    options: [
      {
        label: "there's a baby. sleep comes in pieces.",
        type: "context",
        points: 0,
        nights: "baby",
      },
      {
        label: "an older kid wakes up most nights.",
        type: "context",
        points: 0,
        nights: "kid",
      },
      { label: "mostly quiet. nobody wakes you.", type: "context", points: 0, nights: "quiet" },
      {
        label: "you work nights, or your shifts keep moving.",
        type: "context",
        points: 0,
        nights: "shifts",
      },
    ],
  },
  {
    prompt: "someone who loves you asks how you're really doing. what's the honest answer?",
    options: [
      { label: "\"i'm so tired i can't think.\"", type: "sleeper", points: 3 },
      { label: '"i don\'t know anymore."', type: "ghost", points: 3 },
      { label: '"i\'m good, actually."', type: "healthy", points: 0 },
      { label: '"i can\'t stop, or it all falls apart."', type: "engine", points: 3 },
      { label: '"don\'t poke me right now."', type: "bouncer", points: 3 },
    ],
  },
  {
    prompt: "what do you feel worst about as a Dad?",
    options: [
      { label: "that you lose it with the people you'd die for.", type: "bouncer", points: 3 },
      { label: "that you're always working instead of with them.", type: "engine", points: 3 },
      { label: "nothing big right now. just normal dad guilt.", type: "healthy", points: 0 },
      {
        label: "that you're physically there, but they're not getting you.",
        type: "ghost",
        points: 3,
      },
      { label: "that you're too drained to be who they need.", type: "sleeper", points: 3 },
    ],
  },
];

/** The answer here decides a tie between two types, because it's the one he feels most. */
const WORST_QUESTION = QUESTIONS.findIndex((q) => q.prompt.startsWith("what do you feel worst"));

export interface ResultContent {
  name: string;
  headline: string;
  /** Something he couldn't get from his own answers. Repeating them back is not a result. */
  insight: string[];
  /** Habit 1 as one thing to do today, for the nights he has. `quiet` is the fallback. */
  firstStep: { quiet: string } & Partial<Record<Nights, string>>;
  protocol: string[];
  shareLine: string;
}

// `firstStep` is always habit 1 (`protocol[0]`) made concrete. The PDF opens with
// the same habit, so change the two together.
export const RESULTS: Record<DepletionType, ResultContent> = {
  ghost: {
    name: "the Ghost",
    headline: "you didn't stop caring. you ran out.",
    insight: [
      "going numb doesn't mean you're a bad dad. it's often what's left after pushing everything down for a long time. you turned the volume down on the hard stuff, and the good stuff went quiet with it.",
      "here's the trap. you're waiting to feel like yourself before you do anything about it. it usually works the other way around. you do one small thing, flat as you are, and the feeling shows up later.",
    ],
    firstStep: {
      quiet:
        "take ten minutes today for something you liked before you were a dad. a record, a walk, a few pages, shooting hoops. you don't have to enjoy it. you just have to do it.",
      baby: "ten free minutes won't show up on their own with a baby, so attach it to something you already do. put on an album you loved before kids while you wash the bottles or push the stroller. you don't have to enjoy it. you just have to do it.",
      kid: "you may not get ten free minutes, so attach it to something you already do. put on an album you loved before kids while you do the dishes or make lunches. you don't have to enjoy it. you just have to do it.",
    },
    protocol: [
      "one real thing a day. ten minutes on something that's yours. not the family's, not work's. a walk, a record, a page. if ten free minutes don't exist, attach it to a chore: your music while you wash the bottles counts.",
      "name one thing you felt, out loud or written, once a day. not to fix it. just to prove the wiring still works.",
      "fifteen minutes undistracted with your kid, phone in another room. presence is a muscle. start small enough that you'll actually do it.",
    ],
    shareLine: "i got the Ghost. which dad are you?",
  },
  engine: {
    name: "the Engine",
    headline: "your body's home. your brain's still on shift.",
    insight: [
      "getting ahead won't quiet your head, because the list fills back up. unfinished work keeps poking at you until your brain trusts there's a plan for it.",
      "so you don't have to finish. you have to decide exactly what you'll pick up next, and when. in one set of studies, people who made a specific plan for an unfinished job stopped having it interrupt them, before they'd done any of it.",
    ],
    firstStep: {
      quiet:
        "pick a time to stop work today. five minutes before it, write down the first thing you'll do tomorrow and when you'll do it. then put work away for the night.",
      baby: "a set time won't survive a baby, so use a moment instead. before you pick up the baby this evening, write down the first thing you'll do tomorrow and when. then the phone goes in a drawer until the baby's down.",
      kid: "a set time may not survive bedtime, so use a moment instead. before you start the bedtime routine, write down the first thing you'll do tomorrow and when. then the phone goes in a drawer, and work stays closed after they're down.",
    },
    protocol: [
      "one hard stop a day. just before it, write down the first thing you'll do tomorrow and when. then you're done working. if your day won't hold a set time, stop at a moment instead: when you pick up your kid, work is over.",
      "ten minutes of doing nothing productive. no podcast, no learning, no optimizing. just sit. this will feel insane. do it anyway.",
      "write down one thing you did that mattered that wasn't a task. showed up. listened. were there. retrain what counts.",
    ],
    shareLine: "i got the Engine. which dad are you?",
  },
  bouncer: {
    name: "the Bouncer",
    headline: "the snap starts hours before you snap.",
    insight: [
      "it's rarely about the spilled milk. by the time you yell, you've usually been running hot for hours: no food, no break, noise the whole time. trying harder in that moment is the worst place to fix it, so the work moves to earlier in the day.",
      'and when you do lose it, what you do next counts. go back and say it plainly: "i yelled. that wasn\'t okay, and it wasn\'t your fault. i\'m sorry." short, no speech, no "but".',
    ],
    firstStep: {
      quiet:
        "before you walk into the noise today, stop for ninety seconds. the car, the hallway, the bathroom with the door shut. three slow breaths, and eat something if you haven't. then go in.",
      baby: "take ninety seconds before you take over the baby: three slow breaths, and eat something if you haven't. if the crying is getting to you, lay the baby on their back in an empty crib, close the door and step away. ten minutes of crying in a safe crib is okay. go back when you're calm.",
      kid: 'when they call you tonight, stop outside their door for ninety seconds. three slow breaths, then go in. if you feel it rising in there, say "i need a minute" and step into the hall, or swap with someone if you can.',
    },
    protocol: [
      "a 90-second reset before you walk into the noise. the car, the hallway, the bathroom with the door shut. three slow breaths. eat something if you haven't. decide who you want to be when you open the door.",
      "one physical release a day. walk, lift, push-ups, anything that burns off the braced energy your body is holding. the tension has to go somewhere.",
      'when the heat rises, name it: "i\'m spiking." that one second buys you a gap. but know what this is: the airbag, not the brakes. habits 1 and 2 are the brakes.',
    ],
    shareLine: "i got the Bouncer. which dad are you?",
  },
  sleeper: {
    name: "the Sleeper",
    headline: "you don't need more willpower. you need one solid stretch.",
    insight: [
      "broken sleep can hit your mood harder than short sleep. in one study, after two nights, people who were woken again and again had lost more than twice as much of their good mood as people who slept just as little in one piece.",
      "so stop chasing eight hours you can't get right now. go after one stretch nobody interrupts. and if you sleep a full night and still wake up wrecked, or you snore loudly, ask a doctor about sleep apnea. no habit fixes that one.",
    ],
    firstStep: {
      quiet:
        "tonight, take your twenty minutes right after the kids go down. before the dishes, before the phone. then lights out. a lot of late nights are really about getting some time back, so take it first.",
      baby: "split tonight into two shifts, say before 1am and after. whoever's off sleeps in another room if you've got one. can't split it, or you're on your own? go to bed when the baby does and leave the dishes. and if you're nodding off holding the baby, put them in the crib first. a couch or armchair is a dangerous place to fall asleep with them.",
      kid: "split the wake-ups tonight: one of you takes everything before 2am, the other takes everything after. on your own? go to bed when your kid does, and leave the dishes. the early hours are your best shot at one solid stretch.",
      shifts:
        "pick the block you'll sleep after your next shift and treat it like night. dark room, phone in another room, and tell everyone at home the exact hours you're not to be woken unless it's an emergency.",
    },
    protocol: [
      "protect one solid stretch of sleep every day. if a kid is up at night, split it into shifts, or go down when they do. if the house is quiet, pick a lights-out and keep it. charge the phone across the room.",
      "twenty minutes that are yours before that stretch starts. a book, a shower, the garage, nothing at all. not the phone. you're not giving up your time, you're taking it first instead of taking it out of your sleep.",
      "ten minutes of daylight and movement after you wake up. it helps set the clock your sleep runs on. cheap, fast, works with a stroller.",
    ],
    shareLine: "i got the Sleeper. which dad are you?",
  },
};

/** One line on how his type and his runner-up feed each other. Keyed both ways by `pairLine()`. */
const PAIR_LINES: Record<string, string> = {
  "ghost+engine":
    "staying busy can be how you avoid noticing the numb part. when you stop and it feels flat, that's not a sign to get back to work.",
  "ghost+bouncer":
    "flat most of the day, then a snap that seems to come out of nowhere. it doesn't. you've just stopped noticing the warning signs.",
  "ghost+sleeper":
    "being short on sleep can make everything feel flat. fix the sleep first. if you catch up and it's still flat after two weeks, tell a doctor.",
  "engine+bouncer":
    "your family gets the leftovers of your workday. a lot of what sets you off is being interrupted, not what they did.",
  "engine+sleeper":
    "work runs late, so your own time starts late, so your sleep starts late. fix the start of the evening and the end gets easier.",
  "bouncer+sleeper":
    "short sleep makes a short fuse. some of what feels like a temper problem is a sleep problem.",
};

export function pairLine(a: DepletionType, b: DepletionType): string {
  return PAIR_LINES[`${a}+${b}`] ?? PAIR_LINES[`${b}+${a}`];
}

/** Shown instead of a type when a Dad picks mostly healthy answers. He has no plan to sign up for. */
export const STEADY_RESULT = {
  name: "the Steady Dad",
  headline: "you're doing alright. keep it that way.",
  insight:
    "you've got some rest, some patience and some time that's yours. it's easy to lose in a busy month, and it usually goes one skipped thing at a time. work out which habit is holding the rest up, and don't let that one be the first to go.",
  firstStep:
    "you've got something to give right now. pick one dad you know and ask him how he's really doing this week. when he says \"fine\", ask again.",
  shareLine: "i got the Steady Dad. which dad are you?",
};

/**
 * The 14-day rebuild PDF for a type. These are static files in `public/`, built
 * by `design/build-protocols.ts` — the content lives in `design/protocol-content.ts`
 * and in `RESULTS` above. Dads reach them from `/plan`, the page Followrs delivers.
 */
export function protocolPdfPath(type: DepletionType): string {
  return `/protocols/wday-${type}-14-day-rebuild.pdf`;
}

const TIEBREAK_PRIORITY: DepletionType[] = ["bouncer", "ghost", "sleeper", "engine"];

export type Scores = Record<DepletionType, number>;

export const emptyScores = (): Scores => ({ ghost: 0, engine: 0, bouncer: 0, sleeper: 0 });

const isDepletion = (t: OptionType): t is DepletionType => t !== "healthy" && t !== "context";

export function computeScores(answers: (number | undefined)[]): Scores {
  const scores = emptyScores();
  answers.forEach((idx, qi) => {
    if (idx === undefined) return;
    const opt = QUESTIONS[qi]?.options[idx];
    if (opt && isDepletion(opt.type)) scores[opt.type] += opt.points;
  });
  return scores;
}

// how many questions each type was actually picked in (healthy excluded).
// used as a tiebreak, and to decide whether a second type is worth naming.
export function computeCounts(answers: (number | undefined)[]): Scores {
  const counts = emptyScores();
  answers.forEach((idx, qi) => {
    if (idx === undefined) return;
    const opt = QUESTIONS[qi]?.options[idx];
    if (opt && isDepletion(opt.type)) counts[opt.type] += 1;
  });
  return counts;
}

export type QuizOutcome = DepletionType | "steady";

// out of the 6 scored questions. starting cutoff, adjust against real responses.
export const STEADY_MIN_HEALTHY = 5;

export function countHealthy(answers: (number | undefined)[]): number {
  return answers.filter(
    (idx, qi) => idx !== undefined && QUESTIONS[qi]?.options[idx]?.type === "healthy",
  ).length;
}

/** What the result screen shows: the Steady Dad, or a depletion type. */
export function computeOutcome(answers: (number | undefined)[]): QuizOutcome {
  if (countHealthy(answers) >= STEADY_MIN_HEALTHY) return "steady";
  return computeResult(answers);
}

export function computeResult(answers: (number | undefined)[]): DepletionType {
  const scores = computeScores(answers);
  const counts = computeCounts(answers);
  const maxPoints = Math.max(...TIEBREAK_PRIORITY.map((t) => scores[t]));
  let candidates = TIEBREAK_PRIORITY.filter((t) => scores[t] === maxPoints);
  if (candidates.length === 1) return candidates[0];
  // first tiebreak: what he said he feels worst about.
  const worst = QUESTIONS[WORST_QUESTION]?.options[answers[WORST_QUESTION] ?? -1]?.type;
  const felt = candidates.find((t) => t === worst);
  if (felt) return felt;
  // second: the type he picked most often. last: the fixed priority order.
  const maxCount = Math.max(...candidates.map((t) => counts[t]));
  candidates = candidates.filter((t) => counts[t] === maxCount);
  return candidates[0];
}

/** The second type, if he picked it at least twice. One stray answer isn't worth naming. */
export function computeRunnerUp(
  answers: (number | undefined)[],
  type: DepletionType,
): DepletionType | null {
  const scores = computeScores(answers);
  const counts = computeCounts(answers);
  const others = TIEBREAK_PRIORITY.filter((t) => t !== type && counts[t] >= 2);
  others.sort((a, b) => scores[b] - scores[a]);
  return others[0] ?? null;
}

export function nightsFrom(answers: (number | undefined)[]): Nights {
  for (const [qi, idx] of answers.entries()) {
    const nights = idx === undefined ? undefined : QUESTIONS[qi]?.options[idx]?.nights;
    if (nights) return nights;
  }
  return "quiet";
}
