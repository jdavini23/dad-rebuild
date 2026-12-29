# Which Dad Are You? Quiz questions (v4)

7 questions. Six are scored: each option maps to a depletion type and a point value, and each has a **healthy** option that scores 0. Question 5, about nights, is not scored. It only picks which version of the first step a Dad sees. See `quiz-scoring.md`.

The option order is mixed on purpose, so no position belongs to one type.

Source: `src/lib/quiz-data.ts`

---

## Q1. the evening rush at home is about to start. what's running in your head?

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

## Q3. it's 9pm and the house is finally quiet. what do you actually do?

| Option | Type | Points |
| --- | --- | --- |
| fight to stay awake, or you're already gone. | sleeper | 3 |
| something that's actually yours, and you enjoy it. | healthy | 0 |
| back to work, or the side project. there's always more. | engine | 3 |
| sit on the couch and feel basically nothing. | ghost | 3 |
| sit there still wound up. you held it together all day. | bouncer | 2 |

## Q4. how have you slept the last few weeks?

| Option | Type | Points |
| --- | --- | --- |
| your brain won't stop going through tomorrow. | engine | 2 |
| you lie there tense, replaying the day. | bouncer | 2 |
| you sleep enough, but mornings feel flat. | ghost | 2 |
| not enough. you're up late, up early or up with a kid. | sleeper | 3 |
| you sleep fine and wake up okay. | healthy | 0 |

## Q5. what are nights like at your house?

| Option | Nights |
| --- | --- |
| there's a baby. sleep comes in pieces. | baby |
| an older kid wakes up most nights. | kid |
| mostly quiet. nobody wakes you. | quiet |
| you work nights, or your shifts keep moving. | shifts |

## Q6. someone who loves you asks how you're really doing. what's the honest answer?

| Option | Type | Points |
| --- | --- | --- |
| "i'm so tired i can't think." | sleeper | 3 |
| "i don't know anymore." | ghost | 3 |
| "i'm good, actually." | healthy | 0 |
| "i can't stop, or it all falls apart." | engine | 3 |
| "don't poke me right now." | bouncer | 3 |

## Q7. what do you feel worst about as a Dad?

| Option | Type | Points |
| --- | --- | --- |
| that you lose it with the people you'd die for. | bouncer | 3 |
| that you're always working instead of with them. | engine | 3 |
| nothing big right now. just normal dad guilt. | healthy | 0 |
| that you're physically there, but they're not getting you. | ghost | 3 |
| that you're too drained to be who they need. | sleeper | 3 |
