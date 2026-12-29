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
      "pick the thing and pick the time, or the chore you'll attach it to. ten minutes, today, something that's yours. do it badly. done is the only bar there is.",
      "same ten minutes, same slot. you're not looking for a feeling yet. you're proving the slot exists.",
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
      "pick your hard stop and say it out loud to another human. a time, if your day holds one. if it doesn't, a moment, like picking up your kid. first, write down tomorrow's first job.",
      "write tomorrow's first job, then hit the stop. later, write down what you were sure would break — and whether it did. keep the paper.",
      "hit it again. notice the pull to sneak back in after the kids are down. name it. don't obey it.",
      "add habit 2. after the stop, ten minutes of nothing productive. no podcast, no learning, no optimizing.",
      "both. the ten minutes of nothing will feel like waste. it isn't waste, it's the rep. waste is the fourth hour of a task you're too fried to do well.",
      "both. today, don't fill the silence with tomorrow's plan. catch yourself planning and the ten starts over.",
      "week one. count the stops you hit out of seven. just the number. no story about the ones you missed.",
      "add habit 3. one line at night: something you did that mattered that wasn't a task.",
      "all three. today's line can't contain a producing verb. showed up. listened. stayed. sat there.",
      "all three. stop fifteen minutes earlier than usual and watch what breaks. this is a test, and you like tests.",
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
      "pick the spot for the reset: the car, the hallway, the bathroom with the door shut. today, three slow breaths there before you go in. eat something if you haven't.",
      'reset again. before the third breath, finish the sentence: "walking in, i want to be ___."',
      "reset again. if you forgot and you're already in the noise, step back out and do it. late still counts.",
      "add habit 2. one physical release. walk, lift, push-ups, stairs. the point is the burn-off, not the workout.",
      "both. do the release earlier than feels necessary. the tank has to be filled before 6pm. after 6pm you're just apologizing.",
      "both. find where you hold it — jaw, shoulders, hands, gut. that's your gauge. check it once at noon.",
      "week one. count the days you snapped. don't explain them, don't rank them. just the number, so day 13 has something to measure against.",
      'add habit 3. when the heat rises, name it. "i\'m spiking." out loud lands harder than in your head.',
      'all three. today, if you spike, say "i need a minute" and leave the room for sixty seconds. holding the baby? lay them on their back in an empty crib first.',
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
      "everything else you'd like to fix, the patience, the focus, the mood, gets harder without rest. so this doesn't start with discipline, and it doesn't ask for eight hours you can't get. it starts with one stretch of sleep that nobody interrupts. if staying up late is the only time that feels like yours, we move that time instead of deleting it. if a kid is what keeps you up, you split the night or you go down when they do. some nights still won't go your way. protect the stretch on the nights you can.",
    days: [
      "pick your stretch. which hours tonight are for sleep and nothing else? if a kid is up at night, agree who covers which half. write it down.",
      "take the stretch. phone charges across the room when it starts. this will feel like losing something, because it is.",
      "take it again. if sleep doesn't come, stay lying down in the dark anyway. protecting the time is the habit.",
      "add habit 2. twenty minutes that are yours before the stretch starts. decide now what fills them. not the phone. if twenty won't fit, take five.",
      "both. you're not giving up your time. you're taking it first, instead of taking it out of your sleep. defend it like you defend the stretch.",
      "both. if something broke your stretch, write down what. a kid waking up is nobody's fault. a phone in the bed is a thing you can move.",
      "week one. count the nights you got your stretch out of seven. just the number.",
      "add habit 3. ten minutes of daylight and movement after you wake up. outside, not through a window. bring the stroller if you have to.",
      "all three. morning light helps set the clock your sleep runs on. it's easy to skip because the payoff doesn't show up until night.",
      "all three. rate your patience at 6pm, one to ten. write the number down. you'll want it on day 14.",
      "all three. no caffeine after 2pm, one day only. notice what's different when you lie down.",
      "all three, clean.",
      "all three. count this week's nights against day 7's number.",
      "all three. rate your patience at 6pm again and read day 10's number. then pick the one you're keeping past today.",
    ],
    keeper:
      "for you it's habit 1, the one solid stretch. habit 2 makes it easier to go to bed and habit 3 makes it easier to fall asleep, but the stretch is what the rest of your day is standing on. when the kid's nights change, move the hours. keep the stretch.",
  },
};
