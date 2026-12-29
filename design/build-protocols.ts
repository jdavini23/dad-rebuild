/**
 * Builds the four 14-day rebuild PDFs in `public/protocols/`.
 *
 *   bun run design/build-protocols.ts
 *
 * Content comes from two places and neither is this file:
 *   - the three daily non-negotiables, the headline, the "what you might
 *     not see" and rough-nights copy → `RESULTS` in `src/lib/quiz-data.ts` (same copy the
 *     result screen renders, so the PDF can never drift from the web result)
 *   - the 14 days, the phases, and the closing pages → `protocol-content.ts`
 *
 * This file is layout only. Change wording in the two files above.
 *
 * Rendering needs a Chromium. It looks for one at $CHROME, then at the
 * Playwright browser that ships in CI images, then on PATH. Fonts are pulled
 * from Google Fonts at build time and embedded into the PDF by Chromium, so
 * the build needs network — a render that silently falls back to Times is the
 * one failure that looks fine in a terminal and wrong in every inbox, so the
 * script hard-fails if the brand fonts didn't make it into the output.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { RESULTS, type DepletionType } from "../src/lib/quiz-data";
import { DAY_FIFTEEN, MISS_CLAUSE, PHASES, PROTOCOLS } from "./protocol-content";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = resolve(ROOT, "public/protocols");
const TMP_DIR = resolve(ROOT, "node_modules/.cache/wday-protocols");
const FONT_CSS = resolve(ROOT, "design/fonts/brand-embed.css");
const LOGO = `data:image/svg+xml;base64,${readFileSync(resolve(ROOT, "public/brand/logo-light.svg")).toString("base64")}`;

const RUNNING_LOW: Record<DepletionType, string> = {
  ghost: "time that's yours",
  engine: "an off switch",
  bouncer: "patience",
  sleeper: "unbroken sleep",
};

const CHROME_CANDIDATES = [
  process.env.CHROME,
  "/opt/pw-browsers/chromium",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
].filter((p): p is string => Boolean(p));

function findChrome(): string {
  for (const candidate of CHROME_CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(
    `no chromium found. tried:\n  ${CHROME_CANDIDATES.join("\n  ")}\nset CHROME=/path/to/chrome and re-run.`,
  );
}

/** The four faces the PDF stylesheet asks for, fetched one weight at a time. */
const FONT_FACES = [
  { family: "Fraunces", weight: 900 },
  { family: "Outfit", weight: 400 },
  { family: "Outfit", weight: 500 },
  { family: "Outfit", weight: 700 },
] as const;

const googleFontsCss = (family: string, weight: number) =>
  `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&display=block`;

/**
 * A pre-woff2 UA, on purpose — it is what makes the PDFs readable.
 *
 * Both families on Google Fonts are *variable*: a modern UA gets one woff2 with a
 * `wght` axis, and every weight resolves to the same file. Skia cannot embed
 * a variable-font instance in a PDF, so Chromium silently falls back to Type 3
 * fonts and writes every glyph as a path procedure. That is legal PDF and Chrome
 * reads it back perfectly, which is what makes it so easy to ship — but stricter
 * viewers (Apple Preview and Quick Look among them) render Type 3 text as
 * nothing, so the file opens as blank pages with the hairline rules still on it.
 *
 * An old UA gets static per-weight .ttf instances instead, which Chromium embeds
 * as ordinary TrueType subsets that every viewer can draw.
 *
 * `assertFontsEmbedded()` enforces the outcome, so this cannot regress silently.
 */
const UA =
  "Mozilla/5.0 (Linux; U; Android 2.2; en-us; Nexus One Build/FRF91) " +
  "AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1";

/** curl, not fetch — it's the one HTTP client that reliably honours a corporate
 *  proxy's CA bundle, and this runs on a dev machine, never in the app. */
function curl(url: string, binary: boolean): Buffer {
  return execFileSync("curl", ["-sSfL", "-A", UA, url], {
    maxBuffer: 32 * 1024 * 1024,
    encoding: binary ? "buffer" : "utf8",
  }) as unknown as Buffer;
}

/**
 * Fraunces and Outfit as static .ttf instances, inlined as base64 data URIs.
 *
 * The result is cached at `design/fonts/brand-embed.css` and committed, which
 * buys two things: the PDF render needs no network (headless Chromium does not
 * inherit a proxy the way curl does), and the four PDFs are byte-reproducible
 * instead of tracking whatever Google is serving that week. Delete the cache
 * file to re-pull. Both are SIL OFL 1.1, so embedding and redistribution
 * are covered.
 *
 * One weight per request: asking for `wght@400;500;700` in a single call gets
 * back one face for the family, not three, because the legacy endpoint has no
 * variable axis to hand back.
 */
let fontCssCache: string | undefined;

function fontCss(): string {
  if (fontCssCache) return fontCssCache;
  if (existsSync(FONT_CSS)) return (fontCssCache = readFileSync(FONT_CSS, "utf8"));

  console.log("  fetching Fraunces and Outfit (no cache at design/fonts/brand-embed.css)…");

  const out = FONT_FACES.map(({ family, weight }) => {
    const sheet = curl(googleFontsCss(family, weight), false).toString();
    const face = sheet.match(/@font-face\s*\{[^}]*\}/)?.[0];
    if (!face) throw new Error(`no @font-face for ${family} ${weight}:\n${sheet}`);

    const url = face.match(/url\((https:\/\/[^)]+\.ttf)\)/)?.[1];
    if (!url) {
      throw new Error(
        `${family} ${weight}: Google served no .ttf — a variable woff2 would render ` +
          `as Type 3 glyphs and open blank in strict viewers. Face was:\n${face}`,
      );
    }
    const b64 = curl(url, true).toString("base64");
    return face.replace(url, `data:font/truetype;base64,${b64}`);
  });

  const css = `/* Generated by design/build-protocols.ts — do not edit.\n   Fraunces + Outfit as static per-weight .ttf instances, inlined so PDF renders\n   need no network. Static, not variable: Chromium cannot embed a variable-font\n   instance and falls back to Type 3 glyph procedures, which render as blank\n   pages in Apple Preview and other strict viewers.\n   Licence: SIL Open Font License 1.1 */\n\n${out.join("\n\n")}\n`;
  mkdirSync(dirname(FONT_CSS), { recursive: true });
  writeFileSync(FONT_CSS, css, "utf8");
  console.log(`  cached ${out.length} faces → design/fonts/brand-embed.css`);
  return (fontCssCache = css);
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function styles(): string {
  return /* css */ `
${fontCss()}

@page { size: letter; margin: 0; }

* { margin: 0; padding: 0; box-sizing: border-box; }

:root {
  /* Same palette as the quiz and dadsfirststep.com. */
  --cream: #fff7ed;
  --ink: #292524;
  --muted: #57534e;
  --orange: #f97316;
  --orange-deep: #ea580c;
  --orange-text: #c2410c;
  --line: #d6d3d1;
}

html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

body {
  font-family: "Outfit", system-ui, sans-serif;
  background: #ffffff;
  color: var(--ink);
}

/* Only the cover is cream. The other pages stay white because Dads are told to
   print this, and seven full-bleed pages would eat a cartridge. */
.page {
  position: relative;
  width: 8.5in;
  height: 11in;
  padding: 0.65in 0.9in 0.6in;
  background: #ffffff;
  break-after: page;
  display: flex;
  flex-direction: column;
}
/* deliberately NOT overflow:hidden — clipping would hide a page that no longer
   fits behind a silently cropped PDF. Letting it spill pushes the excess onto
   an extra printed page, which the page-count assertion below turns into a
   build failure. */
.page:last-child { break-after: auto; }

/* ---- shared marks ---------------------------------------------------- */

.small { font-size: 9.5pt; font-weight: 500; color: var(--muted); }

.label { font-size: 11pt; font-weight: 700; color: var(--orange-text); }

.runner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12pt;
  border-bottom: 1.5pt solid var(--ink);
  margin-bottom: 28pt;
}
.runner img { height: 36pt; width: auto; display: block; }

.foot {
  margin-top: auto;
  padding-top: 12pt;
  border-top: 1.5pt solid var(--ink);
  display: flex;
  justify-content: space-between;
}

h1, h2, h3, .display {
  font-family: "Fraunces", Georgia, serif;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

h2 { font-size: 21pt; margin-bottom: 12pt; }

p.body { font-size: 11.5pt; line-height: 1.6; }
p.body + p.body { margin-top: 11pt; }

.gap { height: 21pt; }

/* The hard offset shadow is a solid box-shadow with no blur, so it prints as a
   plain vector shape. */
.card {
  border: 1.5pt solid var(--ink);
  border-radius: 12pt;
  background: #ffffff;
  box-shadow: 4.5pt 4.5pt 0 0 var(--orange);
}

/* ---- cover ----------------------------------------------------------- */

.cover { background: var(--cream); padding-top: 0.8in; }
.cover .logo { height: 104pt; width: auto; display: block; }
.cover .title { font-size: 46pt; line-height: 1; margin-top: 40pt; }
.cover .kicker { font-size: 14pt; color: var(--muted); margin-top: 12pt; }
.cover .hero { margin-top: auto; margin-bottom: auto; padding: 32pt 34pt; }
.cover .type { font-size: 62pt; line-height: 1; color: var(--orange-deep); margin-top: 6pt; }
.cover .headline { font-size: 19pt; font-weight: 700; line-height: 1.25; margin-top: 16pt; text-wrap: balance; }
.meta { display: flex; gap: 40pt; margin-top: 24pt; }
.meta .v { display: block; font-size: 12pt; font-weight: 700; margin-top: 3pt; }

/* ---- non-negotiables ------------------------------------------------- */

.nn { display: flex; align-items: flex-start; gap: 16pt; padding: 20pt 22pt; }
.nn + .nn { margin-top: 18pt; }
.nn .habit { flex: none; width: 46pt; line-height: 1.7; }
.nn .t { font-size: 12pt; line-height: 1.55; }

/* ---- phase overview -------------------------------------------------- */

.phase-row {
  display: grid;
  grid-template-columns: 1.45in 1fr;
  gap: 24pt;
  padding: 18pt 22pt;
}
.phase-row + .phase-row { margin-top: 16pt; }
.phase-row .n { font-size: 19pt; margin-top: 3pt; }
.phase-row .i { font-size: 11pt; line-height: 1.55; align-self: center; }

/* ---- the 14 days ----------------------------------------------------- */

.phase-head { display: flex; align-items: baseline; gap: 10pt; margin-bottom: 5pt; }
.phase-head .nm { font-size: 18pt; }
.phase-intent { font-size: 10pt; line-height: 1.45; color: var(--muted); margin-bottom: 10pt; max-width: 6in; }
.phase-block + .phase-block { margin-top: 22pt; }

.day { display: flex; align-items: flex-start; gap: 12pt; padding: 9pt 0; border-top: 0.75pt solid var(--line); }
.day:last-child { border-bottom: 0.75pt solid var(--line); }
.box { flex: none; width: 15pt; height: 15pt; border: 1.5pt solid var(--ink); border-radius: 4pt; margin-top: 1pt; }
.day .num { flex: none; width: 42pt; font-size: 12pt; font-weight: 700; color: var(--orange-text); line-height: 1.4; }
.day .txt { font-size: 11pt; line-height: 1.5; }

/* ---- callout --------------------------------------------------------- */

.callout { border-radius: 12pt; background: var(--ink); color: #ffffff; padding: 28pt 30pt; box-shadow: 4.5pt 4.5pt 0 0 var(--orange); }
.callout h3 { font-size: 26pt; margin-bottom: 16pt; }
.callout p { font-size: 11.5pt; line-height: 1.6; }
.callout p + p { margin-top: 11pt; }

.keeper { padding: 20pt 22pt; font-size: 12pt; line-height: 1.55; }
`;
}

/** Logo and plan name across the top of every page but the cover. */
function runner(type: DepletionType): string {
  return /* html */ `<div class="runner">
    <img src="${LOGO}" alt="Dad's First Step" />
    <span class="small">${esc(RESULTS[type].name)} · the 14-day rebuild</span>
  </div>`;
}

function footer(type: DepletionType, page: number): string {
  return /* html */ `<div class="foot">
    <span class="small">dadsfirststep.com</span>
    <span class="small">${esc(RESULTS[type].name)} · page ${page}</span>
  </div>`;
}

function coverPage(type: DepletionType): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page cover">
  <div>
    <img class="logo" src="${LOGO}" alt="Dad's First Step" />
    <h1 class="title">the 14-day rebuild</h1>
    <p class="kicker">built for one type. yours.</p>
  </div>

  <div class="hero card">
    <span class="label">your type</span>
    <div class="type display">${esc(r.name)}</div>
    <p class="headline">${esc(r.headline)}</p>
    <div class="meta">
      <div>
        <span class="small">what's running low</span>
        <span class="v">${esc(RUNNING_LOW[type])}</span>
      </div>
      <div>
        <span class="small">commitment</span>
        <span class="v">14 days · 3 daily habits, one at a time</span>
      </div>
    </div>
  </div>

  ${footer(type, 1)}
</section>`;
}

/** Habit 1 for the houses where the plain version won't survive. Same copy as the result screen. */
const ROUGH_NIGHTS = [
  { nights: "baby", label: "with a baby:" },
  { nights: "kid", label: "with an older kid who wakes up:" },
  { nights: "shifts", label: "if you work nights:" },
] as const;

function diagnosisPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  const p = PROTOCOLS[type];
  return /* html */ `
<section class="page">
  ${runner(type)}

  <h2>what you might not see</h2>
  ${r.insight.map((b) => `<p class="body">${esc(b)}</p>`).join("")}

  <div class="gap"></div>

  <h2>if nights are rough at your house</h2>
  ${ROUGH_NIGHTS.filter(({ nights }) => r.firstStep[nights])
    .map(
      ({ nights, label }) =>
        `<p class="body"><b>${label}</b> ${esc(r.firstStep[nights] ?? "")}</p>`,
    )
    .join("")}

  <div class="gap"></div>

  <h2>why these fourteen days look like this</h2>
  <p class="body">${esc(p.premise)}</p>

  ${footer(type, page)}
</section>`;
}

function nonNegotiablesPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page">
  ${runner(type)}

  <h2>your 3 daily habits</h2>
  <p class="body" style="margin-bottom: 22pt; max-width: 5.9in;">
    these three are the whole protocol. every one of the fourteen days is built out of
    them, plus a small extra on a few days. they're called habit 1, 2 and 3 from here on.
  </p>
  ${r.protocol
    .map(
      (line, i) => /* html */ `
  <div class="nn card">
    <span class="habit label">habit ${i + 1}</span>
    <div class="t">${esc(line)}</div>
  </div>`,
    )
    .join("")}

  ${footer(type, page)}
</section>`;
}

function phasesPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page">
  ${runner(type)}

  <h2>how the fourteen days run</h2>
  <p class="body" style="margin-bottom: 24pt; max-width: 5.9in;">
    you don't do all three from day one. that's the version that dies on day four.
    they come in one at a time, in this order.
  </p>

  ${PHASES.map(
    (ph) => /* html */ `
  <div class="phase-row card">
    <div>
      <span class="label">days ${ph.range[0]}&ndash;${ph.range[1]}</span>
      <div class="n display">${esc(ph.name)}</div>
    </div>
    <div class="i">${esc(ph.intent)}</div>
  </div>`,
  ).join("")}

  ${footer(type, page)}
</section>`;
}

function missPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page">
  ${runner(type)}

  <div class="callout">
    <h3>${esc(MISS_CLAUSE.title)}</h3>
    ${MISS_CLAUSE.body.map((b) => `<p>${esc(b)}</p>`).join("")}
  </div>

  <div class="gap"></div>

  <h2>how to use the next two pages</h2>
  <p class="body">
    one line per day, one box per day. tick it at night, not in the morning &mdash; you're
    recording what happened, not promising what will.
  </p>
  <p class="body">
    the days name your habits by number. habit 1, 2 and 3 are the three on page 3,
    in that order. each one joins on the day the plan says, not before.
  </p>

  ${footer(type, page)}
</section>`;
}

function daysPage(type: DepletionType, phases: typeof PHASES, page: number): string {
  const r = RESULTS[type];
  const p = PROTOCOLS[type];
  return /* html */ `
<section class="page">
  ${runner(type)}

  ${phases
    .map((ph) => {
      const rows = [];
      for (let d = ph.range[0]; d <= ph.range[1]; d++) {
        rows.push(/* html */ `
    <div class="day">
      <span class="box"></span>
      <span class="num">day ${d}</span>
      <span class="txt">${esc(p.days[d - 1])}</span>
    </div>`);
      }
      return /* html */ `
  <div class="phase-block">
    <div class="phase-head">
      <span class="label">days ${ph.range[0]}&ndash;${ph.range[1]}</span>
      <span class="nm display">${esc(ph.name)}</span>
    </div>
    <div class="phase-intent">${esc(ph.intent)}</div>
    ${rows.join("")}
  </div>`;
    })
    .join("")}

  ${footer(type, page)}
</section>`;
}

function closingPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  const p = PROTOCOLS[type];
  return /* html */ `
<section class="page">
  ${runner(type)}

  <h2>${esc(DAY_FIFTEEN.title)}</h2>
  ${DAY_FIFTEEN.body.map((b) => `<p class="body">${esc(b)}</p>`).join("")}

  <div class="gap"></div>

  <h2>the one to keep</h2>
  <div class="keeper card">${esc(p.keeper)}</div>

  <div class="gap"></div>

  <h2>if it's more than tired</h2>
  <p class="body">
    if you've felt low, angry or numb most days for two weeks, tell your doctor. if you're
    thinking about hurting yourself, call or text 988, any time, in the US.
  </p>
  ${
    type === "bouncer"
      ? `<p class="body">if you're ever worried you might hurt your kid, get them somewhere safe,
    step away, and call or text Childhelp at 800-422-4453.</p>`
      : ""
  }
  <p class="body">
    new baby? about 1 in 10 new dads gets depressed. Postpartum Support International helps
    dads too: call or text 800-944-4773.
  </p>

  <div class="gap"></div>

  <h2>say it out loud</h2>
  <p class="body">${esc(r.shareLine)} dad-rebuild.vercel.app</p>

  ${footer(type, page)}
</section>`;
}

export function pagesFor(type: DepletionType): string[] {
  return [
    coverPage(type),
    diagnosisPage(type, 2),
    nonNegotiablesPage(type, 3),
    phasesPage(type, 4),
    missPage(type, 5),
    daysPage(type, PHASES.slice(0, 2), 6),
    daysPage(type, PHASES.slice(2), 7),
    closingPage(type, 8),
  ];
}

/** Wrap page markup in the document shell. Exported so the design-check script
 *  can shoot individual pages without duplicating the stylesheet. */
export function wrapDocument(type: DepletionType, pages: string[]): string {
  return /* html */ `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${esc(RESULTS[type].name)} — the 14-day rebuild</title>
    <style>${styles()}</style>
  </head>
  <body>${pages.join("\n")}
    <script>
      // Read back by the --dump-dom pass in assertNoOverflow(). Each .page is a
      // fixed 11in; anything taller is content Chromium will crop out of the
      // PDF without a word of complaint.
      document.body.dataset.overflow = [...document.querySelectorAll(".page")]
        .map((p, i) => (p.scrollHeight > p.clientHeight + 1 ? i + 1 : 0))
        .filter(Boolean)
        .join(",");
    </script>
  </body>
</html>`;
}

function documentFor(type: DepletionType): string {
  return wrapDocument(type, pagesFor(type));
}

/**
 * Three checks, because "the font name is in the file" is not one of them.
 *
 * Chromium writes a /FontDescriptor naming the family whether or not it managed
 * to embed the font program, so a name match passes on a PDF whose text is
 * unreadable. What has to be true is that the glyphs ship as an embedded
 * TrueType subset (/FontFile2) and *not* as Type 3 procedures — Type 3 is what
 * Skia falls back to for a variable font, and it opens as blank pages in Apple
 * Preview and other viewers that will not synthesise a Type 3 face.
 */
function assertFontsEmbedded(raw: string, type: DepletionType) {
  if (raw.includes("/Type3")) {
    throw new Error(
      `${type}: text is drawn with Type 3 fonts, which render blank in strict viewers. ` +
        `the fonts in design/fonts/brand-embed.css must be static .ttf instances, not ` +
        `a variable woff2 — delete the file and re-run with network access.`,
    );
  }
  if (!raw.includes("/FontFile2")) {
    throw new Error(
      `${type}: no embedded font program — the render fell back to a system font. ` +
        `delete design/fonts/brand-embed.css and re-run with network access.`,
    );
  }
  for (const family of ["Fraunces", "Outfit"]) {
    if (!raw.includes(family)) {
      throw new Error(
        `${type}: no /BaseFont for "${family}" — the render fell back to a system font. ` +
          `delete design/fonts/brand-embed.css and re-run with network access.`,
      );
    }
  }
}

/**
 * Catches a page whose copy has outgrown its 11in.
 *
 * Page count can't detect this: the sections are a fixed height, so overflow
 * doesn't paginate onto a 9th page — Chromium just crops it and still reports
 * 8. The only honest check is to measure scrollHeight in a real layout, which
 * is what the inline script in wrapDocument() does; this reads its answer back
 * out of --dump-dom. Worth the second Chromium pass — the failure it prevents
 * is a sentence that's missing from a file already sitting in someone's inbox.
 */
function assertNoOverflow(chrome: string, htmlPath: string, type: DepletionType) {
  const dom = execFileSync(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--virtual-time-budget=8000",
      "--dump-dom",
      `file://${htmlPath}`,
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] },
  );

  const found = dom.match(/data-overflow="([^"]*)"/);
  if (!found) {
    throw new Error(`${type}: overflow probe did not run — cannot verify page fit.`);
  }
  if (found[1]) {
    throw new Error(
      `${type}: content overflows 11in on page(s) ${found[1]}. ` +
        `chromium silently crops the excess, so shorten the copy or split the page in pagesFor().`,
    );
  }
}

/** Cheap cross-check that the PDF has the sections pagesFor() built. */
function assertPageCount(raw: string, expected: number, type: DepletionType) {
  const actual = (raw.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  if (actual !== expected) {
    throw new Error(`${type}: rendered ${actual} pages, expected ${expected}.`);
  }
}

function main() {
  const chrome = findChrome();
  mkdirSync(OUT_DIR, { recursive: true });
  mkdirSync(TMP_DIR, { recursive: true });

  const types = Object.keys(RESULTS) as DepletionType[];
  for (const type of types) {
    const htmlPath = resolve(TMP_DIR, `${type}.html`);
    const pdfPath = resolve(OUT_DIR, `wday-${type}-14-day-rebuild.pdf`);
    const pageCount = pagesFor(type).length;
    writeFileSync(htmlPath, documentFor(type), "utf8");

    execFileSync(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        // give webfonts time to land; a fallback render is a silent failure
        "--virtual-time-budget=20000",
        `--print-to-pdf=${pdfPath}`,
        `file://${htmlPath}`,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );

    assertNoOverflow(chrome, htmlPath, type);
    const bytes = readFileSync(pdfPath);
    const raw = bytes.toString("latin1");
    assertFontsEmbedded(raw, type);
    assertPageCount(raw, pageCount, type);
    const kb = (bytes.byteLength / 1024).toFixed(0);
    console.log(
      `  ${type.padEnd(8)} → public/protocols/wday-${type}-14-day-rebuild.pdf  (${pageCount}pp, ${kb} kB)`,
    );
  }

  rmSync(TMP_DIR, { recursive: true, force: true });
  console.log(`\nbuilt ${types.length} protocol PDFs.`);
}

if (import.meta.main) main();
