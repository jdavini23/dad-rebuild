# Which Dad Are You? — Scoring & Results (v3)

Source: `src/lib/quiz-data.ts`

## How scoring works

There are two outputs: a **type** (which depletion archetype) and a **severity** (how deep it runs).

### Steady Dad

A Dad who picks the `healthy` answer on **8 or more of the 11** questions gets the Steady Dad result and no type (`computeOutcome()`). The cutoff is `STEADY_MIN_HEALTHY`, a starting value to calibrate against real responses. Everyone else gets a type.

### Type

1. **Tally points.** Every answer adds its point value to one of four depletion types: `ghost`, `engine`, `bouncer`, `sleeper`. The `healthy` option scores 0 and is never a result type. (Points per option are in `quiz-questions.md`.)
2. **Highest total wins.**
3. **Tiebreak, in order:**
   1. **Most-selected type** — among the types tied on points, the one the Dad picked in the most questions.
   2. **Priority order** — if still tied: `bouncer > ghost > sleeper > engine`.

### Severity

**Sum all type points across the 11 answers.** Fewer `healthy` picks means a higher total. Bands (starting values, calibrate against real responses):

| Band | Total | Use |
| --- | --- | --- |
| a little low | 0–13 | real but early. lightest-touch result and offer. |
| running low | 14–22 | the core case. standard result and offer. |
| running on empty | 23+ | crisis range. hardest-hitting result, strongest offer. |

The result screen shows the band as a subtle "depletion level: …" line.

### Reference logic

```ts
const TIEBREAK_PRIORITY = ["bouncer", "ghost", "sleeper", "engine"];

function computeResult(scores, counts) {
  const maxPoints = Math.max(...TIEBREAK_PRIORITY.map((t) => scores[t]));
  let candidates = TIEBREAK_PRIORITY.filter((t) => scores[t] === maxPoints);
  if (candidates.length > 1) {
    const maxCount = Math.max(...candidates.map((t) => counts[t]));
    candidates = candidates.filter((t) => counts[t] === maxCount);
  }
  return TIEBREAK_PRIORITY.find((t) => candidates.includes(t)) ?? "ghost";
}

function severityBand(total) {
  if (total >= 23) return { id: "running-on-empty", label: "running on empty" };
  if (total >= 14) return { id: "running-low", label: "running low" };
  return { id: "a-little-low", label: "a little low" };
}
```

### Max points per type (verified)

If a single type were picked on every question:

| Type | Max points | Depletion |
| --- | --- | --- |
| ghost | 28 | identity depletion |
| engine | 29 | output depletion |
| bouncer | 29 | regulation depletion |
| sleeper | 29 | physical depletion |

All within a single point, so no type is materially advantaged. (The v2.1 spec listed bouncer and sleeper at 28; the actual ceilings are 29 each.)

---

## Results

### the Ghost — identity depletion
**Headline:** you're here, but you're not.

**What's happening:** identity depletion. you've given so much for so long there's no "you" left under the Dad, the worker, the provider. you're not angry. you're not even sad. you're just gone. autopilot got you through, and now autopilot is all you've got.

**The #1 mistake:** waiting to "feel like" doing something before you do it. the feeling comes back after you act, not before. you're waiting for a signal that won't show up on its own.

**3 daily non-negotiables:**
1. one real thing a day. ten minutes on something that's yours. not the family's, not work's. a walk, a record, a page. small. yours.
2. name one thing you felt, out loud or written, once a day. not to fix it. just to prove the wiring still works.
3. fifteen minutes undistracted with your kid, phone in another room. presence is a muscle. start small enough that you'll actually do it.

**Share line:** i got the Ghost. which dad are you?

---

### the Engine — output depletion
**Headline:** you never stop, and that's the problem.

**What's happening:** output depletion. you turned yourself into a productivity machine. your worth got tied to tasks done, and now stopping feels like failing. but engines that never cool down seize up. you're not heading for burnout someday. you're in it. you just move fast enough to outrun the feeling.

**The #1 mistake:** treating rest as a reward you earn after the list is done. the list is never done. rest isn't the prize. it's the maintenance that keeps the engine running.

**3 daily non-negotiables:**
1. one hard stop a day. pick a time. when you hit it, you're done working. the world keeps spinning. test it.
2. ten minutes of doing nothing productive. no podcast, no learning, no optimizing. just sit. this will feel insane. do it anyway.
3. write down one thing you did that mattered that wasn't a task. showed up. listened. were there. retrain what counts.

**Share line:** i got the Engine. which dad are you?

---

### the Bouncer — regulation depletion
**Headline:** you're on a hair trigger and you hate it.

**What's happening:** regulation depletion. you spend the whole day holding it together, and by the time you're home the tank that controls your reactions is empty. so you snap. then you feel like garbage. then you swear you won't again, and you do. it's not a character flaw. it's a depleted system with no margin left.

**The #1 mistake:** trying to control the snap in the moment. by then it's too late. the fix isn't more willpower at 6pm. it's refueling the tank earlier so there's something left to draw on.

**3 daily non-negotiables:**
1. a 90-second reset before you walk in the door. car still in park. three slow breaths. decide who you want to be when you open it. you're not home until you've done it.
2. one physical release a day. walk, lift, push-ups, anything that burns off the braced energy your body is holding. the tension has to go somewhere.
3. when the heat rises, name it: "i'm spiking." that one second buys you a gap. but know what this is — the airbag, not the brakes. habits 1 and 2 are the brakes.

**Share line:** i got the Bouncer. which dad are you?

---

### the Sleeper — physical depletion
**Headline:** you're worn out, and you've started calling it normal.

**What's happening:** physical depletion. the most basic system is offline. you're not getting real rest, so everything else, your patience, your focus, your body, your mood, runs on fumes. you've normalized exhaustion until you think this is just what being a Dad feels like. it's not. you're depleted at the root.

**The #1 mistake:** treating sleep as the thing that gives when life gets full. maybe that's late-night scrolling. maybe it's a kid who won't sleep. you can't control all of it, so protect the part you can.

**3 daily non-negotiables:**
1. a hard bedtime, same time every night. pick it, defend it like an appointment, and charge the phone across the room when you hit it. this is the whole game.
2. the twenty minutes before that bedtime are yours. a book, a shower, the garage, nothing at all. you're not giving up your time. you're moving it in front of the bedtime instead of stealing it from the far side.
3. ten minutes of daylight and movement in the morning. it sets the clock that runs the whole system. cheap, fast, works.

**Share line:** i got the Sleeper. which dad are you?

---

### the Steady Dad — no type, no plan

**Headline:** you're doing alright. keep it that way.

**What's happening:** you've got some rest, some patience and some time that's yours. that doesn't happen by accident, and it's easy to lose in a busy month.

**What to do:** pick the one habit that keeps you steady and protect it this week. then send this to a dad who could use it.

---

## The 14-day rebuild PDF

The result screen shows only habit 1, because the plan starts with one. The other two join on day 4 and day 8. The **14 days**
themselves live in the PDF each Dad gets after signing up on Followrs — one per type, at
`public/protocols/wday-<type>-14-day-rebuild.pdf`.

Every type shares one spine, with its own daily actions hung on it:

| Days | Phase | What it does |
| --- | --- | --- |
| 1–3 | stabilize | habit 1 only. starting with all three is what kills it by day four. |
| 4–7 | install | habit 2 goes in alongside it. |
| 8–11 | extend | all three, and habit 1 gets more room. |
| 12–14 | lock | run it clean, then cut down to the one habit that survives past day 14. |

Two things in the PDF deliberately have no equivalent on the result screen: the
**miss clause** (miss one day fine, miss two and you resume where you left off —
never restart at day 1) and **day 15**, which tells the Dad to drop back to a
single habit rather than try to hold all three forever.

**Rebuilding:** `bun run design/build-protocols.ts`. Day-by-day copy lives in
`design/protocol-content.ts`; the three non-negotiables are read straight out of
`RESULTS` in `src/lib/quiz-data.ts`, so the PDF can't drift from the web result.
The build fails loudly if a page overflows its 11in or if the brand fonts didn't embed —
both are failures that look fine in a terminal and wrong in an inbox.
