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

// "healthy" options score 0. They pull the severity total down, and enough of
// them gives the Steady Dad result instead of a depletion type.
export type OptionType = DepletionType | "healthy";

export interface QuizOption {
  label: string;
  type: OptionType;
  points: number;
}

export interface QuizQuestion {
  prompt: string;
  options: QuizOption[];
}

// The order of the options is mixed by hand so a Dad can't spot which position
// belongs to which type. Keep it mixed when you edit.
export const QUESTIONS: QuizQuestion[] = [
  {
    prompt: "you're about to switch from work to home. what's running in your head?",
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
    prompt: "your kid melts down in public. what's your honest first reaction?",
    options: [
      { label: "you go cold and handle it like a machine.", type: "ghost", points: 2 },
      { label: "heat shoots up. you're one breath from losing it.", type: "bouncer", points: 3 },
      { label: "you're too wiped to react. you just want it to stop.", type: "sleeper", points: 2 },
      { label: "you stay calm and help them through it.", type: "healthy", points: 0 },
      {
        label: "mostly you're annoyed it's eating time you don't have.",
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
    prompt: "how does your body feel right now?",
    options: [
      { label: "pretty good. you're looking after it.", type: "healthy", points: 0 },
      { label: "tight everywhere. jaw, shoulders, braced for impact.", type: "bouncer", points: 3 },
      { label: "heavy and drained no matter how much you sleep.", type: "sleeper", points: 3 },
      { label: "you've stopped noticing it.", type: "ghost", points: 2 },
      { label: "you're ignoring it. no time to deal with it.", type: "engine", points: 2 },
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
  {
    prompt: "when did you last do something just because you wanted to?",
    options: [
      {
        label: "you can't remember. it feels selfish with so much undone.",
        type: "engine",
        points: 3,
      },
      { label: "too long ago. any free time goes to sleep.", type: "sleeper", points: 2 },
      { label: "you can't think of what that would even be.", type: "ghost", points: 3 },
      { label: "recently. you protect that time.", type: "healthy", points: 0 },
      { label: "you tried, but you were too wound up to enjoy it.", type: "bouncer", points: 2 },
    ],
  },
  {
    prompt: "it's a year from now and nothing has changed. how does that feel?",
    options: [
      { label: "good. you'd take another year like this.", type: "healthy", points: 0 },
      { label: "like you'd be a stranger to yourself.", type: "ghost", points: 3 },
      {
        label: "dread. you'll have worn down the people at home by then.",
        type: "bouncer",
        points: 3,
      },
      {
        label: "fine, as long as you're getting things done. that's what scares you.",
        type: "engine",
        points: 3,
      },
      {
        label: "you can't even picture it. too tired to think that far out.",
        type: "sleeper",
        points: 2,
      },
    ],
  },
  {
    prompt: "you get one free hour. nobody needs you. what happens?",
    options: [
      {
        label: "you reach for your phone and look up an hour later, not sure where it went.",
        type: "ghost",
        points: 2,
      },
      {
        label: "you fill it with something productive without thinking.",
        type: "engine",
        points: 3,
      },
      { label: "you sleep, or wish you could.", type: "sleeper", points: 3 },
      { label: "you can't settle. restless, on edge.", type: "bouncer", points: 2 },
      { label: "you do something that fills you back up.", type: "healthy", points: 0 },
    ],
  },
];

export interface ResultContent {
  name: string;
  headline: string;
  whatsHappening: string;
  mistake: string;
  protocol: string[];
  shareLine: string;
}

export const RESULTS: Record<DepletionType, ResultContent> = {
  ghost: {
    name: "the Ghost",
    headline: "you're here, but you're not.",
    whatsHappening:
      "identity depletion. you've given so much for so long there's no \"you\" left under the Dad, the worker, the provider. you're not angry. you're not even sad. you're just gone. autopilot got you through, and now autopilot is all you've got.",
    mistake:
      "waiting to \"feel like\" doing something before you do it. the feeling comes back after you act, not before. you're waiting for a signal that won't show up on its own.",
    protocol: [
      "one real thing a day. ten minutes on something that's yours. not the family's, not work's. a walk, a record, a page. small. yours.",
      "name one thing you felt, out loud or written, once a day. not to fix it. just to prove the wiring still works.",
      "fifteen minutes undistracted with your kid, phone in another room. presence is a muscle. start small enough that you'll actually do it.",
    ],
    shareLine: "i got the Ghost. which dad are you?",
  },
  engine: {
    name: "the Engine",
    headline: "you never stop, and that's the problem.",
    whatsHappening:
      "output depletion. you turned yourself into a productivity machine. your worth got tied to tasks done, and now stopping feels like failing. but engines that never cool down seize up. you're not heading for burnout someday. you're in it. you just move fast enough to outrun the feeling.",
    mistake:
      "treating rest as a reward you earn after the list is done. the list is never done. rest isn't the prize. it's the maintenance that keeps the engine running.",
    protocol: [
      "one hard stop a day. pick a time. when you hit it, you're done working. the world keeps spinning. test it.",
      "ten minutes of doing nothing productive. no podcast, no learning, no optimizing. just sit. this will feel insane. do it anyway.",
      "write down one thing you did that mattered that wasn't a task. showed up. listened. were there. retrain what counts.",
    ],
    shareLine: "i got the Engine. which dad are you?",
  },
  bouncer: {
    name: "the Bouncer",
    headline: "you're on a hair trigger and you hate it.",
    whatsHappening:
      "regulation depletion. you spend the whole day holding it together, and by the time you're home the tank that controls your reactions is empty. so you snap. then you feel like garbage. then you swear you won't again, and you do. it's not a character flaw. it's a depleted system with no margin left.",
    mistake:
      "trying to control the snap in the moment. by then it's too late. the fix isn't more willpower at 6pm. it's refueling the tank earlier so there's something left to draw on.",
    protocol: [
      "a 90-second reset before you walk in the door. car still in park. three slow breaths. decide who you want to be when you open it. you're not home until you've done it.",
      "one physical release a day. walk, lift, push-ups, anything that burns off the braced energy your body is holding. the tension has to go somewhere.",
      'when the heat rises, name it: "i\'m spiking." that one second buys you a gap. but know what this is — the airbag, not the brakes. habits 1 and 2 are the brakes.',
    ],
    shareLine: "i got the Bouncer. which dad are you?",
  },
  sleeper: {
    name: "the Sleeper",
    headline: "you're worn out, and you've started calling it normal.",
    whatsHappening:
      "physical depletion. the most basic system is offline. you're not getting real rest, so everything else, your patience, your focus, your body, your mood, runs on fumes. you've normalized exhaustion until you think this is just what being a Dad feels like. it's not. you're depleted at the root.",
    mistake:
      "treating sleep as the thing that gives when life gets full. maybe that's late-night scrolling. maybe it's a kid who won't sleep. you can't control all of it, so protect the part you can.",
    protocol: [
      "a hard bedtime, same time every night. pick it, defend it like an appointment, and charge the phone across the room when you hit it. this is the whole game.",
      "the twenty minutes before that bedtime are yours. a book, a shower, the garage, nothing at all. you're not giving up your time. you're moving it in front of the bedtime instead of stealing it from the far side.",
      "ten minutes of daylight and movement in the morning. it sets the clock that runs the whole system. cheap, fast, works.",
    ],
    shareLine: "i got the Sleeper. which dad are you?",
  },
};

/** Shown instead of a type when a Dad picks mostly healthy answers. He has no plan to sign up for. */
export const STEADY_RESULT = {
  name: "the Steady Dad",
  headline: "you're doing alright. keep it that way.",
  whatsHappening:
    "you've got some rest, some patience and some time that's yours. that doesn't happen by accident, and it's easy to lose in a busy month.",
  whatToDo:
    "pick the one habit that keeps you steady and protect it this week. then send this to a dad who could use it.",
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

export function computeScores(answers: (number | undefined)[]): Scores {
  const scores = emptyScores();
  answers.forEach((idx, qi) => {
    if (idx === undefined) return;
    const opt = QUESTIONS[qi]?.options[idx];
    if (opt && opt.type !== "healthy") scores[opt.type] += opt.points;
  });
  return scores;
}

// how many questions each type was actually picked in (healthy excluded).
// used as the first tiebreak when two types tie on points.
export function computeCounts(answers: (number | undefined)[]): Scores {
  const counts = emptyScores();
  answers.forEach((idx, qi) => {
    if (idx === undefined) return;
    const opt = QUESTIONS[qi]?.options[idx];
    if (opt && opt.type !== "healthy") counts[opt.type] += 1;
  });
  return counts;
}

export type QuizOutcome = DepletionType | "steady";

// starting cutoff, adjust against real responses.
export const STEADY_MIN_HEALTHY = 8;

export function countHealthy(answers: (number | undefined)[]): number {
  return answers.filter(
    (idx, qi) => idx !== undefined && QUESTIONS[qi]?.options[idx]?.type === "healthy",
  ).length;
}

/** What the result screen shows: the Steady Dad, or a depletion type. */
export function computeOutcome(answers: (number | undefined)[]): QuizOutcome {
  if (countHealthy(answers) >= STEADY_MIN_HEALTHY) return "steady";
  return computeResult(computeScores(answers), computeCounts(answers));
}

export function computeResult(scores: Scores, counts: Scores): DepletionType {
  const maxPoints = Math.max(...TIEBREAK_PRIORITY.map((t) => scores[t]));
  let candidates = TIEBREAK_PRIORITY.filter((t) => scores[t] === maxPoints);
  // first tiebreak: the type the Dad selected most often.
  if (candidates.length > 1) {
    const maxCount = Math.max(...candidates.map((t) => counts[t]));
    candidates = candidates.filter((t) => counts[t] === maxCount);
  }
  // final tiebreak: fixed priority order (TIEBREAK_PRIORITY is already in order).
  return TIEBREAK_PRIORITY.find((t) => candidates.includes(t)) ?? "ghost";
}

// total type points across all answers (healthy scores 0, so it just lowers
// the total). drives the severity read.
export function computeSeverity(scores: Scores): number {
  return scores.ghost + scores.engine + scores.bouncer + scores.sleeper;
}

export type SeverityId = "a-little-low" | "running-low" | "running-on-empty";

export interface SeverityBand {
  id: SeverityId;
  label: string;
}

// starting bands, calibrate against real responses.
export function severityBand(total: number): SeverityBand {
  if (total >= 23) return { id: "running-on-empty", label: "running on empty" };
  if (total >= 14) return { id: "running-low", label: "running low" };
  return { id: "a-little-low", label: "a little low" };
}
