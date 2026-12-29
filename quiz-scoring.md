# Which Dad Are You? Scoring and results (v4)

Source: `src/lib/quiz-data.ts`

## How scoring works

Six questions are scored. The one about nights is not.

1. **Steady Dad.** 5 or more `healthy` answers out of 6 (`STEADY_MIN_HEALTHY`) gives the Steady Dad result: no type, no plan offer. A starting value, to adjust against real responses.
2. **Type.** Otherwise every answer adds its points to one type and the highest total wins.
3. **Ties**, in order: the type of his "what do you feel worst about" answer, the type he picked most often, then `bouncer > ghost > sleeper > engine`.
4. **Runner-up.** Any other type he picked at least twice is named, with one line on how the two feed each other.
5. **First step.** The nights answer (`baby`, `kid`, `quiet`, `shifts`) picks the version of habit 1 he sees. A type with no version for his nights falls back to `quiet`.

There is no depletion level any more. It only counted his own answers back to him.

Max points per type: ghost 16, engine 16, bouncer 16, sleeper 17.

## Sources for the health claims

- Broken sleep and mood (31% against 12%): https://hub.jhu.edu/2015/10/30/quality-of-sleep-more-important-than-quantity
- A specific plan stops unfinished work intruding: https://pubmed.ncbi.nlm.nih.gov/21688924/
- Crying baby, safe crib, 10 to 15 minutes: https://www.healthychildren.org/English/ages-stages/baby/crying-colic/Pages/calming-a-fussy-baby.aspx
- Couch and armchair risk: https://healthychildren.org/English/ages-stages/baby/sleep/Pages/safe-sleep-tips-for-sleep-deprived-parents.aspx
- 1 in 10 dads, and the PSI number: https://www.postpartum.net/get-help/help-for-dads/
- How it can look in men: https://utswmed.org/medblog/paternal-postpartum-depression/
- Childhelp number, for parents too: https://kidshealth.org/en/parents/child-abuse.html

## Results

### the Ghost

**Headline:** you didn't stop caring. you ran out.

**What you might not see:** going numb doesn't mean you're a bad dad. it's often what's left after pushing everything down for a long time. you turned the volume down on the hard stuff, and the good stuff went quiet with it. here's the trap. you're waiting to feel like yourself before you do anything about it. it usually works the other way around. you do one small thing, flat as you are, and the feeling shows up later.

**Do this first:**
- quiet: take ten minutes today for something you liked before you were a dad. a record, a walk, a few pages, shooting hoops. you don't have to enjoy it. you just have to do it.
- baby: ten free minutes won't show up on their own with a baby, so attach it to something you already do. put on an album you loved before kids while you wash the bottles or push the stroller. you don't have to enjoy it. you just have to do it.
- kid: you may not get ten free minutes, so attach it to something you already do. put on an album you loved before kids while you do the dishes or make lunches. you don't have to enjoy it. you just have to do it.

**3 daily habits:**
1. one real thing a day. ten minutes on something that's yours. not the family's, not work's. a walk, a record, a page. if ten free minutes don't exist, attach it to a chore: your music while you wash the bottles counts.
2. name one thing you felt, out loud or written, once a day. not to fix it. just to prove the wiring still works.
3. fifteen minutes undistracted with your kid, phone in another room. presence is a muscle. start small enough that you'll actually do it.

**Share line:** i got the Ghost. which dad are you?

### the Engine

**Headline:** your body's home. your brain's still on shift.

**What you might not see:** getting ahead won't quiet your head, because the list fills back up. unfinished work keeps poking at you until your brain trusts there's a plan for it. so you don't have to finish. you have to decide exactly what you'll pick up next, and when. in one set of studies, people who made a specific plan for an unfinished job stopped having it interrupt them, before they'd done any of it.

**Do this first:**
- quiet: pick a time to stop work today. five minutes before it, write down the first thing you'll do tomorrow and when you'll do it. then put work away for the night.
- baby: a set time won't survive a baby, so use a moment instead. before you pick up the baby this evening, write down the first thing you'll do tomorrow and when. then the phone goes in a drawer until the baby's down.
- kid: a set time may not survive bedtime, so use a moment instead. before you start the bedtime routine, write down the first thing you'll do tomorrow and when. then the phone goes in a drawer, and work stays closed after they're down.

**3 daily habits:**
1. one hard stop a day. just before it, write down the first thing you'll do tomorrow and when. then you're done working. if your day won't hold a set time, stop at a moment instead: when you pick up your kid, work is over.
2. ten minutes of doing nothing productive. no podcast, no learning, no optimizing. just sit. this will feel insane. do it anyway.
3. write down one thing you did that mattered that wasn't a task. showed up. listened. were there. retrain what counts.

**Share line:** i got the Engine. which dad are you?

### the Bouncer

**Headline:** the snap starts hours before you snap.

**What you might not see:** it's rarely about the spilled milk. by the time you yell, you've usually been running hot for hours: no food, no break, noise the whole time. trying harder in that moment is the worst place to fix it, so the work moves to earlier in the day. and when you do lose it, what you do next counts. go back and say it plainly: "i yelled. that wasn't okay, and it wasn't your fault. i'm sorry." short, no speech, no "but".

**Do this first:**
- quiet: before you walk into the noise today, stop for ninety seconds. the car, the hallway, the bathroom with the door shut. three slow breaths, and eat something if you haven't. then go in.
- baby: take ninety seconds before you take over the baby: three slow breaths, and eat something if you haven't. if the crying is getting to you, lay the baby on their back in an empty crib, close the door and step away. ten minutes of crying in a safe crib is okay. go back when you're calm.
- kid: when they call you tonight, stop outside their door for ninety seconds. three slow breaths, then go in. if you feel it rising in there, say "i need a minute" and step into the hall, or swap with someone if you can.

**3 daily habits:**
1. a 90-second reset before you walk into the noise. the car, the hallway, the bathroom with the door shut. three slow breaths. eat something if you haven't. decide who you want to be when you open the door.
2. one physical release a day. walk, lift, push-ups, anything that burns off the braced energy your body is holding. the tension has to go somewhere.
3. when the heat rises, name it: "i'm spiking." that one second buys you a gap. but know what this is: the airbag, not the brakes. habits 1 and 2 are the brakes.

**Share line:** i got the Bouncer. which dad are you?

### the Sleeper

**Headline:** you don't need more willpower. you need one solid stretch.

**What you might not see:** broken sleep can hit your mood harder than short sleep. in one study, after two nights, people who were woken again and again had lost more than twice as much of their good mood as people who slept just as little in one piece. so stop chasing eight hours you can't get right now. go after one stretch nobody interrupts. and if you sleep a full night and still wake up wrecked, or you snore loudly, ask a doctor about sleep apnea. no habit fixes that one.

**Do this first:**
- quiet: tonight, take your twenty minutes right after the kids go down. before the dishes, before the phone. then lights out. a lot of late nights are really about getting some time back, so take it first.
- baby: split tonight into two shifts, say before 1am and after. whoever's off sleeps in another room if you've got one. can't split it, or you're on your own? go to bed when the baby does and leave the dishes. and if you're nodding off holding the baby, put them in the crib first. a couch or armchair is a dangerous place to fall asleep with them.
- kid: split the wake-ups tonight: one of you takes everything before 2am, the other takes everything after. on your own? go to bed when your kid does, and leave the dishes. the early hours are your best shot at one solid stretch.
- shifts: pick the block you'll sleep after your next shift and treat it like night. dark room, phone in another room, and tell everyone at home the exact hours you're not to be woken unless it's an emergency.

**3 daily habits:**
1. protect one solid stretch of sleep every day. if a kid is up at night, split it into shifts, or go down when they do. if the house is quiet, pick a lights-out and keep it. charge the phone across the room.
2. twenty minutes that are yours before that stretch starts. a book, a shower, the garage, nothing at all. not the phone. you're not giving up your time, you're taking it first instead of taking it out of your sleep.
3. ten minutes of daylight and movement after you wake up. it helps set the clock your sleep runs on. cheap, fast, works with a stroller.

**Share line:** i got the Sleeper. which dad are you?

### Runner-up lines

- ghost + engine: staying busy can be how you avoid noticing the numb part. when you stop and it feels flat, that's not a sign to get back to work.
- ghost + bouncer: flat most of the day, then a snap that seems to come out of nowhere. it doesn't. you've just stopped noticing the warning signs.
- ghost + sleeper: being short on sleep can make everything feel flat. fix the sleep first. if you catch up and it's still flat after two weeks, tell a doctor.
- engine + bouncer: your family gets the leftovers of your workday. a lot of what sets you off is being interrupted, not what they did.
- engine + sleeper: work runs late, so your own time starts late, so your sleep starts late. fix the start of the evening and the end gets easier.
- bouncer + sleeper: short sleep makes a short fuse. some of what feels like a temper problem is a sleep problem.

### the Steady Dad

**Headline:** you're doing alright. keep it that way.

**What you might not see:** you've got some rest, some patience and some time that's yours. it's easy to lose in a busy month, and it usually goes one skipped thing at a time. work out which habit is holding the rest up, and don't let that one be the first to go.

**Do this first:** you've got something to give right now. pick one dad you know and ask him how he's really doing this week. when he says "fine", ask again.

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
