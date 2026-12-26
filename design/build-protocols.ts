/**
 * Builds the four 14-day rebuild PDFs in `public/protocols/`.
 *
 *   bun run design/build-protocols.ts
 *
 * Content comes from two places and neither is this file:
 *   - the three daily non-negotiables, the headline, the "what's happening"
 *     and "mistake" copy → `RESULTS` in `src/lib/quiz-data.ts` (same copy the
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
 * script hard-fails if Geist didn't make it into the output.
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
const FONT_CSS = resolve(ROOT, "design/fonts/geist-embed.css");

const DEPLETION: Record<DepletionType, string> = {
  ghost: "identity depletion",
  engine: "output depletion",
  bouncer: "regulation depletion",
  sleeper: "physical depletion",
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

/** The five faces the PDF stylesheet asks for, fetched one weight at a time. */
const FONT_FACES = [
  { family: "Geist", weight: 400 },
  { family: "Geist", weight: 500 },
  { family: "Geist", weight: 600 },
  { family: "Geist Mono", weight: 400 },
  { family: "Geist Mono", weight: 500 },
] as const;

const googleFontsCss = (family: string, weight: number) =>
  `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&display=block`;

/**
 * A pre-woff2 UA, on purpose — it is what makes the PDFs readable.
 *
 * Geist on Google Fonts is a *variable* font: a modern UA gets one woff2 with a
 * `wght` axis, and all three weights resolve to the same file. Skia cannot embed
 * a variable-font instance in a PDF, so Chromium silently falls back to Type 3
 * fonts and writes every glyph as a path procedure. That is legal PDF and Chrome
 * reads it back perfectly, which is what makes it so easy to ship — but stricter
 * viewers (Apple Preview and Quick Look among them) render Type 3 text as
 * nothing, so the file opens as blank pages with the hairline rules still on it.
 *
 * An old UA gets static per-weight .ttf instances instead, which Chromium embeds
 * as ordinary TrueType subsets that every viewer can draw. The cost is that the
 * legacy endpoint does not unicode-range subset, so the cached CSS is ~440 kB
 * rather than ~180 kB. That is a build artifact; Chromium still subsets down to
 * the glyphs actually used, and the shipped PDFs come out smaller than before.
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
 * Geist and Geist Mono as static .ttf instances, inlined as base64 data URIs.
 *
 * The result is cached at `design/fonts/geist-embed.css` and committed, which
 * buys two things: the PDF render needs no network (headless Chromium does not
 * inherit a proxy the way curl does), and the four PDFs are byte-reproducible
 * instead of tracking whatever Google is serving that week. Delete the cache
 * file to re-pull. Geist is SIL OFL 1.1, so embedding and redistribution are
 * covered.
 *
 * One weight per request: asking for `wght@400;500;600` in a single call gets
 * back one face for the family, not three, because the legacy endpoint has no
 * variable axis to hand back.
 */
let fontCssCache: string | undefined;

function fontCss(): string {
  if (fontCssCache) return fontCssCache;
  if (existsSync(FONT_CSS)) return (fontCssCache = readFileSync(FONT_CSS, "utf8"));

  console.log("  fetching Geist (no cache at design/fonts/geist-embed.css)…");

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

  const css = `/* Generated by design/build-protocols.ts — do not edit.\n   Geist + Geist Mono as static per-weight .ttf instances, inlined so PDF renders\n   need no network. Static, not variable: Chromium cannot embed a variable-font\n   instance and falls back to Type 3 glyph procedures, which render as blank\n   pages in Apple Preview and other strict viewers.\n   Licence: SIL Open Font License 1.1 */\n\n${out.join("\n\n")}\n`;
  mkdirSync(dirname(FONT_CSS), { recursive: true });
  writeFileSync(FONT_CSS, css, "utf8");
  console.log(`  cached ${out.length} faces → design/fonts/geist-embed.css`);
  return (fontCssCache = css);
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const pad = (n: number) => String(n).padStart(2, "0");

function styles(): string {
  return /* css */ `
${fontCss()}

@page { size: letter; margin: 0; }

* { margin: 0; padding: 0; box-sizing: border-box; }

:root {
  --background: #fafafa;
  --foreground: #171717;
  --muted-foreground: #525252;
  --border: #ebebeb;
  --card: #ffffff;
}

html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

body {
  font-family: "Geist", system-ui, sans-serif;
  background: var(--background);
  color: var(--foreground);
  -webkit-font-smoothing: antialiased;
}

.page {
  position: relative;
  width: 8.5in;
  height: 11in;
  padding: 0.85in 0.9in 0.75in;
  background: var(--background);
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

.mono {
  font-family: "Geist Mono", ui-monospace, monospace;
  font-size: 8pt;
  text-transform: lowercase;
  letter-spacing: 0.14em;
  color: var(--muted-foreground);
}

.runner {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 10pt;
  border-bottom: 0.75pt solid var(--border);
  margin-bottom: 34pt;
}
.runner .wordmark { color: var(--foreground); font-weight: 500; }

.foot {
  margin-top: auto;
  padding-top: 14pt;
  border-top: 0.75pt solid var(--border);
  display: flex;
  justify-content: space-between;
}

h2.label {
  font-family: "Geist Mono", ui-monospace, monospace;
  font-size: 8pt;
  font-weight: 500;
  text-transform: lowercase;
  letter-spacing: 0.14em;
  color: var(--muted-foreground);
  margin-bottom: 12pt;
}

p.body {
  font-size: 11pt;
  line-height: 1.62;
  color: #262626;
}
p.body + p.body { margin-top: 11pt; }

.rule { height: 0.75pt; background: var(--border); margin: 26pt 0; }

/* ---- cover ----------------------------------------------------------- */

/* .foot carries margin-top:auto, which would otherwise swallow every bit of
   free space on the page. The second block claims its own auto so the two
   split it and the type name lands in the lower third. */
.cover .hero { margin-top: auto; margin-bottom: auto; }
.cover .kicker { font-size: 11pt; color: var(--muted-foreground); margin-top: 26pt; }

.cover .type {
  font-size: 68pt;
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 0.94;
  margin-top: 8pt;
}

.cover .headline {
  font-size: 21pt;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.24;
  margin-top: 22pt;
  max-width: 5.4in;
}

.cover .title {
  font-size: 40pt;
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 1.02;
}

.meta { display: flex; gap: 34pt; margin-top: 30pt; }
.meta .k { display: block; margin-bottom: 5pt; }
.meta .v { font-size: 10.5pt; font-weight: 500; }

/* ---- non-negotiables ------------------------------------------------- */

.nn { border: 0.75pt solid var(--border); border-radius: 12pt; background: var(--card); padding: 24pt 26pt; }
.nn + .nn { margin-top: 12pt; }
.nn .n { font-family: "Geist Mono", ui-monospace, monospace; font-size: 9pt; font-weight: 500; margin-bottom: 9pt; display: block; }
.nn .t { font-size: 11pt; line-height: 1.58; color: #262626; }

/* ---- phase overview -------------------------------------------------- */

.phase-row {
  display: grid;
  grid-template-columns: 1.5in 1fr;
  gap: 26pt;
  padding: 22pt 0;
  border-top: 0.75pt solid var(--border);
}
.phase-row:last-of-type { border-bottom: 0.75pt solid var(--border); }
.phase-row .r { font-family: "Geist Mono", ui-monospace, monospace; font-size: 8pt; letter-spacing: 0.14em; color: var(--muted-foreground); }
.phase-row .n { font-size: 19pt; font-weight: 600; letter-spacing: -0.025em; margin-top: 7pt; }
.phase-row .i { font-size: 11pt; line-height: 1.6; color: #262626; align-self: center; }

/* ---- the 14 days ----------------------------------------------------- */

.phase-head {
  display: flex;
  align-items: baseline;
  gap: 12pt;
  margin-bottom: 7pt;
}
.phase-head .nm { font-size: 14pt; font-weight: 600; letter-spacing: -0.02em; }
.phase-intent { font-size: 9.5pt; line-height: 1.5; color: var(--muted-foreground); margin-bottom: 13pt; max-width: 5.9in; }
.phase-block + .phase-block { margin-top: 24pt; }

.day { display: flex; align-items: flex-start; gap: 12pt; padding: 9pt 0; border-top: 0.75pt solid var(--border); }
.day:last-child { border-bottom: 0.75pt solid var(--border); }
.box { flex: none; width: 12pt; height: 12pt; border: 1pt solid #a3a3a3; border-radius: 3pt; margin-top: 2.5pt; }
.day .num { flex: none; width: 26pt; font-family: "Geist Mono", ui-monospace, monospace; font-size: 9pt; font-weight: 500; margin-top: 2pt; }
.day .txt { font-size: 10.5pt; line-height: 1.5; color: #262626; }

/* ---- callout --------------------------------------------------------- */

.callout { border-radius: 12pt; background: var(--foreground); color: #ffffff; padding: 30pt 32pt; }
.callout h3 { font-size: 26pt; font-weight: 600; letter-spacing: -0.03em; line-height: 1.08; margin-bottom: 18pt; }
.callout p { font-size: 11pt; line-height: 1.62; color: rgba(255, 255, 255, 0.86); }
.callout p + p { margin-top: 11pt; }

.keeper { border-left: 2pt solid var(--foreground); padding-left: 18pt; }
.keeper .t { font-size: 11pt; line-height: 1.62; color: #262626; }
`;
}

function coverPage(type: DepletionType): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page cover">
  <div>
    <div class="runner">
      <span class="mono wordmark">wday.</span>
      <span class="mono">which dad are you</span>
    </div>
    <div class="title">the 14-day<br />rebuild</div>
    <p class="kicker">built for one type. yours.</p>
  </div>

  <div class="hero">
    <span class="mono">your type</span>
    <div class="type">${esc(r.name)}</div>
    <p class="headline">${esc(r.headline)}</p>
    <div class="meta">
      <div>
        <span class="mono k">diagnosis</span>
        <span class="v">${esc(DEPLETION[type])}</span>
      </div>
      <div>
        <span class="mono k">commitment</span>
        <span class="v">14 days · 3 daily non-negotiables</span>
      </div>
    </div>
  </div>

  <div class="foot">
    <span class="mono">whichdadareyou.com</span>
    <span class="mono">${esc(type)} · 01</span>
  </div>
</section>`;
}

function diagnosisPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  const p = PROTOCOLS[type];
  return /* html */ `
<section class="page">
  <div class="runner">
    <span class="mono wordmark">wday.</span>
    <span class="mono">${esc(r.name)} · the 14-day rebuild</span>
  </div>

  <h2 class="label">what's happening</h2>
  <p class="body">${esc(r.whatsHappening)}</p>

  <div class="rule"></div>

  <h2 class="label">the #1 mistake your type makes</h2>
  <p class="body">${esc(r.mistake)}</p>

  <div class="rule"></div>

  <h2 class="label">why these fourteen days look like this</h2>
  <p class="body">${esc(p.premise)}</p>

  <div class="foot">
    <span class="mono">whichdadareyou.com</span>
    <span class="mono">${esc(type)} · ${pad(page)}</span>
  </div>
</section>`;
}

function nonNegotiablesPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page">
  <div class="runner">
    <span class="mono wordmark">wday.</span>
    <span class="mono">${esc(r.name)} · the 14-day rebuild</span>
  </div>

  <h2 class="label">your 3 daily non-negotiables</h2>
  <p class="body" style="margin-bottom: 22pt; max-width: 5.9in;">
    these three are the whole protocol. every one of the fourteen days is built out of
    them &mdash; nothing else gets added, ever. they're referred to by number from here on.
  </p>
  ${r.protocol
    .map(
      (line, i) => /* html */ `
  <div class="nn">
    <span class="n">${pad(i + 1)}</span>
    <div class="t">${esc(line)}</div>
  </div>`,
    )
    .join("")}

  <div class="foot">
    <span class="mono">whichdadareyou.com</span>
    <span class="mono">${esc(type)} · ${pad(page)}</span>
  </div>
</section>`;
}

function phasesPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page">
  <div class="runner">
    <span class="mono wordmark">wday.</span>
    <span class="mono">${esc(r.name)} · the 14-day rebuild</span>
  </div>

  <h2 class="label">how the fourteen days run</h2>
  <p class="body" style="margin-bottom: 24pt; max-width: 5.9in;">
    you don't do all three from day one. that's the version that dies on day four.
    they come in one at a time, in this order.
  </p>

  ${PHASES.map(
    (ph) => /* html */ `
  <div class="phase-row">
    <div>
      <span class="r">days ${ph.range[0]}&ndash;${ph.range[1]}</span>
      <div class="n">${esc(ph.name)}</div>
    </div>
    <div class="i">${esc(ph.intent)}</div>
  </div>`,
  ).join("")}

  <div class="foot">
    <span class="mono">whichdadareyou.com</span>
    <span class="mono">${esc(type)} · ${pad(page)}</span>
  </div>
</section>`;
}

function missPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  return /* html */ `
<section class="page">
  <div class="runner">
    <span class="mono wordmark">wday.</span>
    <span class="mono">${esc(r.name)} · the 14-day rebuild</span>
  </div>

  <div class="callout">
    <h3>${esc(MISS_CLAUSE.title)}</h3>
    ${MISS_CLAUSE.body.map((b) => `<p>${esc(b)}</p>`).join("")}
  </div>

  <div class="rule"></div>

  <h2 class="label">how to use the next two pages</h2>
  <p class="body">
    one line per day, one box per day. tick it at night, not in the morning &mdash; you're
    recording what happened, not promising what will.
  </p>
  <p class="body">
    the days name your non-negotiables by number. 01, 02 and 03 are the three on the
    previous page, in that order. nothing new gets introduced that isn't on that page.
  </p>

  <div class="foot">
    <span class="mono">whichdadareyou.com</span>
    <span class="mono">${esc(type)} · ${pad(page)}</span>
  </div>
</section>`;
}

function daysPage(type: DepletionType, phases: typeof PHASES, page: number): string {
  const r = RESULTS[type];
  const p = PROTOCOLS[type];
  return /* html */ `
<section class="page">
  <div class="runner">
    <span class="mono wordmark">wday.</span>
    <span class="mono">${esc(r.name)} · the 14-day rebuild</span>
  </div>

  ${phases
    .map((ph) => {
      const rows = [];
      for (let d = ph.range[0]; d <= ph.range[1]; d++) {
        rows.push(/* html */ `
    <div class="day">
      <span class="box"></span>
      <span class="num">${pad(d)}</span>
      <span class="txt">${esc(p.days[d - 1])}</span>
    </div>`);
      }
      return /* html */ `
  <div class="phase-block">
    <div class="phase-head">
      <span class="mono">days ${ph.range[0]}&ndash;${ph.range[1]}</span>
      <span class="nm">${esc(ph.name)}</span>
    </div>
    <div class="phase-intent">${esc(ph.intent)}</div>
    ${rows.join("")}
  </div>`;
    })
    .join("")}

  <div class="foot">
    <span class="mono">whichdadareyou.com</span>
    <span class="mono">${esc(type)} · ${pad(page)}</span>
  </div>
</section>`;
}

function closingPage(type: DepletionType, page: number): string {
  const r = RESULTS[type];
  const p = PROTOCOLS[type];
  return /* html */ `
<section class="page">
  <div class="runner">
    <span class="mono wordmark">wday.</span>
    <span class="mono">${esc(r.name)} · the 14-day rebuild</span>
  </div>

  <h2 class="label">${esc(DAY_FIFTEEN.title)}</h2>
  ${DAY_FIFTEEN.body.map((b) => `<p class="body">${esc(b)}</p>`).join("")}

  <div class="rule"></div>

  <h2 class="label">the one to keep</h2>
  <div class="keeper"><div class="t">${esc(p.keeper)}</div></div>

  <div class="rule"></div>

  <h2 class="label">say it out loud</h2>
  <p class="body">${esc(r.shareLine)}</p>

  <div class="foot">
    <span class="mono">whichdadareyou.com</span>
    <span class="mono">${esc(type)} · ${pad(page)}</span>
  </div>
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
        `the fonts in design/fonts/geist-embed.css must be static .ttf instances, not ` +
        `a variable woff2 — delete the file and re-run with network access.`,
    );
  }
  if (!raw.includes("/FontFile2")) {
    throw new Error(
      `${type}: no embedded font program — the render fell back to a system font. ` +
        `delete design/fonts/geist-embed.css and re-run with network access.`,
    );
  }
  for (const family of ["Geist-", "GeistMono-"]) {
    if (!raw.includes(family)) {
      throw new Error(
        `${type}: no /BaseFont for "${family}" — the render fell back to a system font. ` +
          `delete design/fonts/geist-embed.css and re-run with network access.`,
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
