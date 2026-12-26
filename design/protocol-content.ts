/**
 * Source content for the four 14-day rebuild PDFs in `public/protocols/`.
 *
 * Build-only. Nothing in `src/routes` imports this, so none of it ships in the
 * client bundle — the result screen shows the three non-negotiables and links
 * to the PDF, and the PDF is where the 14 days live.
 *
 * The three non-negotiables themselves are NOT duplicated here. The builder
 * pulls them from `RESULTS[type].protocol` in `src/lib/quiz-data.ts`, which
 * stays the single source of truth. Each day below refers to them by number
 * (habit 1 / 2 / 3) in that same order, so reordering `protocol` there means
 * renumbering the days here.
 *
 * Regenerate after editing:  bun run design/build-protocols.ts
 */

import type { DepletionType } from "../src/lib/quiz-data";

/** The spine every type shares. Four phases across 14 days. */
export interface Phase {
  /** Inclusive 1-indexed day range. */
  range: [number, number];
  name: string;
  /** One line on what this stretch is for, in the WDAY voice. */
  intent: string;
}

export const PHASES: Phase[] = [
  {
    range: [1, 3],
    name: "stabilize",
    intent:
      "one thing. not three. the failure mode here is starting big and quitting on day four, so we start smaller than you think you need.",
  },
  {
    range: [4, 7],
    name: "install",
    intent:
      "the second one goes in. you're not adding effort, you're adding a second slot to a day that already has the first one working.",
  },
  {
    range: [8, 11],
    name: "extend",
    intent:
      "all three now, and the first one gets more room. this is the stretch where it stops being a plan and starts being how the day runs.",
  },
  {
    range: [12, 14],
    name: "lock",
    intent:
      "run it clean, then cut it down. fourteen days doesn't end with all three forever. it ends with you knowing which one you'd defend.",
  },
];

/** Shared across all four PDFs — the thing none of the protocols said. */
export const MISS_CLAUSE = {
  title: "you're going to miss a day",
  body: [
    "not maybe. the plan already assumes it. so here is the only rule about missing, and it matters more than any of the fourteen days:",
    "miss one, fine. miss two in a row and you do not restart at day one — you pick up on the day you were on. the streak is not the point. the streak is the thing that makes men quit on day six and never come back.",
    "fourteen days of showing up badly beats four days of showing up perfectly and disappearing. you are not trying to be good at this. you are trying to still be doing it in three weeks.",
  ],
};

/** Closing page, shared spine, type-specific keeper named in `keeper`. */
export const DAY_FIFTEEN = {
  title: "day 15",
  body: [
    "nothing about day 15 is dramatic. you don't graduate, and there's no next tier to buy.",
    "here's what usually trips people up: they try to hold all three forever, hold none of them a few weeks later, and decide the whole thing didn't work. don't do that. day 14 asks you to pick one. pick it and let the other two go.",
    "one habit you still have in six months beats three you had for two weeks. that's the entire strategy. the other two are still on page 3 when you want them back.",
  ],
};

export interface TypeProtocol {
  /** Short read on what these 14 days are doing for this type specifically. */
  premise: string;
  /** Exactly 14 lines, day 1 → day 14. */
  days: string[];
  /** The one to keep past day 14 — named on the closing page. */
  keeper: string;
}

export const PROTOCOLS: Record<DepletionType, TypeProtocol> = {
  ghost: {
    premise:
      "you can't think your way back into being a person. the feeling you're waiting for arrives after the action, which means the whole fourteen days is just proof-of-life reps — small, boring, and yours. we start with ten minutes because ten minutes is under the bar where you'd negotiate with yourself.",
    days: [
      "pick the thing and pick the time. ten minutes, today, something that's yours. do it badly. done is the only bar there is.",
      "same ten minutes, same time. you're not looking for a feeling yet. you're proving the slot exists.",
      "ten minutes again. at the end, one sentence on what that was like. one. then close it.",
      "add habit 2. your ten minutes, then name one thing you felt today. out loud or on paper. one word counts.",
      'both. if naming it is hard, use the smallest true word you\'ve got. "tired" is a real answer. "nothing" is not — try again.',
      "both. notice whether you reached for your phone during the ten. no verdict on it. just notice.",
      "week one. seven days of ten minutes is seventy minutes that belonged to you. that's seventy more than the week before.",
      "add habit 3. fifteen minutes with your kid, phone in another room. not an activity you run — whatever they're already doing.",
      "all three. during the fifteen, count the times you want to check something. don't check it. the count is the rep.",
      "all three. your ten minutes can stretch to twenty today. only if you want it. wanting it is the actual milestone.",
      "all three. today the feeling goes to a person, not a page. your partner, a friend, anyone with a pulse.",
      "all three, clean. no renegotiating the times with yourself this morning.",
      'all three. write one line: what\'s different about you than on day 1. "barely anything" is an acceptable and common answer.',
      "all three. then pick the one you're keeping past today. one. the other two go back on the shelf.",
    ],
    keeper:
      "for you it's almost always habit 1 — the ten minutes. it's the only one of the three that's about you existing rather than you performing, and it's the one that makes the other two possible later.",
  },

  engine: {
    premise:
      "you don't need a better system. you have excellent systems, which is the problem — you'll turn this into one if nobody stops you. so these fourteen days aren't about doing more correctly. they're about proving, with evidence you collect yourself, that stopping doesn't cost what you think it costs.",
    days: [
      "pick your hard stop and say the time out loud to another human. today. a time, not a range.",
      "hit the stop. then write down what you were sure would break — and whether it did. keep the paper.",
      "hit it again. notice the pull to sneak back in after the kids are down. name it. don't obey it.",
      "add habit 2. after the stop, ten minutes of nothing productive. no podcast, no learning, no optimizing.",
      "both. the ten minutes of nothing will feel like waste. it isn't waste, it's the rep. waste is the fourth hour of a task you're too fried to do well.",
      "both. today, don't fill the silence with tomorrow's plan. catch yourself planning and the ten starts over.",
      "week one. count the stops you hit out of seven. just the number. no story about the ones you missed.",
      "add habit 3. one line at night: something you did that mattered that wasn't a task.",
      "all three. today's line can't contain a producing verb. showed up. listened. stayed. sat there.",
      "all three. move the hard stop fifteen minutes earlier and watch what breaks. this is a test, and you like tests.",
      "all three. tell one person at work about the stop. that's the day it stops being a secret and becomes a boundary.",
      "all three, clean.",
      "all three. read back your seven \"mattered\" lines in one sitting. that's the ledger you've never once kept.",
      "all three. then pick the one you're keeping past today. one. put it in the calendar as a real appointment with a real name.",
    ],
    keeper:
      "for you it's habit 1 — the hard stop. habit 2 and habit 3 are both downstream of it; neither one survives a day with no edge on it. and habit 1 is the only one you can't quietly turn back into productivity.",
  },

  bouncer: {
    premise:
      "the snap at 6pm is not a 6pm problem. by then the tank that runs your reactions has been empty for hours, and no amount of willpower refills it in the doorway. so almost nothing in these fourteen days happens at the moment you lose it. it happens earlier, on purpose, while you still have something to work with.",
    days: [
      "pick the spot for the reset — the driveway, the last corner, the parking space. today: three slow breaths there before you go in.",
      'reset again. before the third breath, finish the sentence: "walking in, i want to be ___."',
      "reset again. if you forgot and got inside first, walk back out and do it. the door is the rule, not the clock.",
      "add habit 2. one physical release. walk, lift, push-ups, stairs. the point is the burn-off, not the workout.",
      "both. do the release earlier than feels necessary. the tank has to be filled before 6pm. after 6pm you're just apologizing.",
      "both. find where you hold it — jaw, shoulders, hands, gut. that's your gauge. check it once at noon.",
      "week one. count the days you snapped. don't explain them, don't rank them. just the number, so day 13 has something to measure against.",
      'add habit 3. when the heat rises, name it. "i\'m spiking." out loud lands harder than in your head.',
      "all three. today, if you spike, name it and then leave the room for sixty seconds. you don't owe anyone an exit line.",
      "all three. after any spike, repair inside the hour. short and plain: \"i lost it, that wasn't about you, i'm sorry.\" no speech.",
      "all three. move the release to the morning if it isn't there yet. see whether the evening runs different.",
      "all three, clean.",
      "all three. count this week's snap days and put it next to day 7's number. that comparison is the whole report card.",
      "all three. then pick the one you're keeping past today. one. the other two come back when you need them.",
    ],
    keeper:
      "for you it's habit 1 — the ninety-second reset. it's ninety seconds, it sits at the exact seam where your day turns into their evening, and it's the only one of the three that's cheap enough to survive a genuinely terrible week.",
  },

  sleeper: {
    premise:
      "everything else you'd like to fix — the patience, the focus, the body, the mood — is downstream of a system that isn't getting rest. so this doesn't start with discipline. it starts with a bedtime. if you've been staying up late, that was probably the only time that felt like yours, so we move it instead of deleting it. if a kid is what keeps you up, some nights won't go your way. hold the bedtime on the nights you can, because that's the part you control.",
    days: [
      "pick the bedtime. a real one, tonight. write it somewhere you'll see it at 10pm, not somewhere you'll see it in the morning.",
      "hit the bedtime. phone charges across the room when you do. this will feel like losing something, because it is.",
      "hit it again. if sleep doesn't come, fine — be in bed at the time anyway. the time is the habit. the sleep follows it, not the other way round.",
      "add habit 2. the twenty minutes before the bedtime are yours. decide now what fills them. not the phone.",
      "both. this is the trade, so name it plainly: you're not giving up your time. you moved it in front of the bedtime instead of stealing it from the far side. defend the twenty exactly like you defend the bedtime.",
      "both. if you blew past the bedtime, write down what pulled you. that's a thing to plan around next week, not a thing to feel bad about tonight.",
      "week one. count the nights you hit it out of seven. just the number.",
      "add habit 3. ten minutes of daylight and movement in the morning. outside, not through a window. before the phone.",
      "all three. the morning ten does more for tonight's sleep than anything you do at 10pm. that isn't a metaphor, it's the clock that runs the system.",
      "all three. rate your patience at 6pm, one to ten. write the number down. you'll want it on day 14.",
      "all three. no caffeine after 2pm, one day only. notice what's different at bedtime.",
      "all three, clean.",
      "all three. count this week's nights against day 7's number.",
      "all three. rate your patience at 6pm again and read day 10's number. then pick the one you're keeping past today.",
    ],
    keeper:
      "for you it's habit 1 — the bedtime. it's always the bedtime. habit 2 is what makes it survivable and habit 3 is what makes it work faster, but the bedtime is the one load-bearing habit you have, and everything else in your life is sitting on top of it.",
  },
};
