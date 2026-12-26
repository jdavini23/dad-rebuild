# Which Dad Are You? — Quiz Questions (v3)

11 questions. Each option maps to a depletion type and a point value. Every question also has a **healthy** option that scores 0. It pulls the severity total down, and 8 or more healthy answers gives the Steady Dad result instead of a type.

The option order is mixed on purpose, so no position belongs to one type.

**Scoring:** each answer adds its points to that depletion type. With fewer than 8 healthy answers, highest total wins; ties break by most-selected type, then priority order **bouncer → ghost → sleeper → engine**. (Severity is the sum of all type points — see `quiz-scoring.md`.)

**Result types:** the Ghost (identity depletion), the Engine (output depletion), the Bouncer (regulation depletion), the Sleeper (physical depletion).

Source: `src/lib/quiz-data.ts`

---

## Q1. you're about to switch from work to home. what's running in your head?

| Option | Type | Points |
| --- | --- | --- |
| still working the problems. you never really clock out. | engine | 3 |
| nothing. blank. just get through it. | ghost | 3 |
| already bracing for the noise and the asks. | bouncer | 3 |
| counting the hours until you can lie down. | sleeper | 3 |
| you take a minute, then go in steady. | healthy | 0 |

## Q2. you just sat down and your kid needs you again. what happens inside you?

| Option | Type | Points |
| --- | --- | --- |
| you feel the snap rising and swallow it. | bouncer | 3 |
| you get up, and you're glad you did. | healthy | 0 |
| you want to, but the tank is empty. | sleeper | 2 |
| you go, but you're somewhere else the whole time. | ghost | 2 |
| you're already calculating what it costs you on everything else. | engine | 2 |

## Q3. your kid melts down in public. what's your honest first reaction?

| Option | Type | Points |
| --- | --- | --- |
| you go cold and handle it like a machine. | ghost | 2 |
| heat shoots up. you're one breath from losing it. | bouncer | 3 |
| you're too wiped to react. you just want it to stop. | sleeper | 2 |
| you stay calm and help them through it. | healthy | 0 |
| mostly you're annoyed it's eating time you don't have. | engine | 2 |

## Q4. it's 9pm and the house is finally quiet. what do you actually do?

| Option | Type | Points |
| --- | --- | --- |
| fight to stay awake, or you're already gone. | sleeper | 3 |
| something that's actually yours, and you enjoy it. | healthy | 0 |
| back to work, or the side project. there's always more. | engine | 3 |
| sit on the couch and feel basically nothing. | ghost | 3 |
| sit there still wound up. you held it together all day. | bouncer | 2 |

## Q5. how does your body feel right now?

| Option | Type | Points |
| --- | --- | --- |
| pretty good. you're looking after it. | healthy | 0 |
| tight everywhere. jaw, shoulders, braced for impact. | bouncer | 3 |
| heavy and drained no matter how much you sleep. | sleeper | 3 |
| you've stopped noticing it. | ghost | 2 |
| you're ignoring it. no time to deal with it. | engine | 2 |

## Q6. how have you slept the last few weeks?

| Option | Type | Points |
| --- | --- | --- |
| your brain won't stop going through tomorrow. | engine | 2 |
| you lie there tense, replaying the day. | bouncer | 2 |
| you sleep enough, but mornings feel flat. | ghost | 2 |
| not enough. you're up late, up early or up with a kid. | sleeper | 3 |
| you sleep fine and wake up okay. | healthy | 0 |

## Q7. someone who loves you asks how you're really doing. what's the honest answer?

| Option | Type | Points |
| --- | --- | --- |
| "i'm so tired i can't think." | sleeper | 3 |
| "i don't know anymore." | ghost | 3 |
| "i'm good, actually." | healthy | 0 |
| "i can't stop, or it all falls apart." | engine | 3 |
| "don't poke me right now." | bouncer | 3 |

## Q8. what do you feel worst about as a Dad?

| Option | Type | Points |
| --- | --- | --- |
| that you lose it with the people you'd die for. | bouncer | 3 |
| that you're always working instead of with them. | engine | 3 |
| nothing big right now. just normal dad guilt. | healthy | 0 |
| that you're physically there, but they're not getting you. | ghost | 3 |
| that you're too drained to be who they need. | sleeper | 3 |

## Q9. when did you last do something just because you wanted to?

| Option | Type | Points |
| --- | --- | --- |
| you can't remember. it feels selfish with so much undone. | engine | 3 |
| too long ago. any free time goes to sleep. | sleeper | 2 |
| you can't think of what that would even be. | ghost | 3 |
| recently. you protect that time. | healthy | 0 |
| you tried, but you were too wound up to enjoy it. | bouncer | 2 |

## Q10. it's a year from now and nothing has changed. how does that feel?

| Option | Type | Points |
| --- | --- | --- |
| good. you'd take another year like this. | healthy | 0 |
| like you'd be a stranger to yourself. | ghost | 3 |
| dread. you'll have worn down the people at home by then. | bouncer | 3 |
| fine, as long as you're getting things done. that's what scares you. | engine | 3 |
| you can't even picture it. too tired to think that far out. | sleeper | 2 |

## Q11. you get one free hour. nobody needs you. what happens?

| Option | Type | Points |
| --- | --- | --- |
| you reach for your phone and look up an hour later, not sure where it went. | ghost | 2 |
| you fill it with something productive without thinking. | engine | 3 |
| you sleep, or wish you could. | sleeper | 3 |
| you can't settle. restless, on edge. | bouncer | 2 |
| you do something that fills you back up. | healthy | 0 |
