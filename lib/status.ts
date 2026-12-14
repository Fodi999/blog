import type { Locale } from '@/lib/i18n';

/* The state of Monge as the site tells it. One place: after a check of the program
   (./tools/check_kernel.sh in the Monge repository) update the numbers here and every page follows.
   Texts around the numbers live in lib/dict/*. */
export const status = {
  /** The newest build of the program and its date (the app's «Что нового»). */
  version: '0.15.248',
  versionDate: '2026-12-14',
  /** The build and the day the home page's screenshots of the window were taken on. */
  shots: { version: '0.15.202', date: '2026-12-04' },
  /** When the numbers below were taken. */
  checked: '2026-12-14',
  /** The full kernel check: every test of the kernel, the document, materials and saved failures. */
  tests: { passed: 1793, failed: 0, seconds: 539 },
  /** Kernel failures saved from real work: fixed ones are replayed on every check; open ones wait (the inbox of
      `python3 tools/cases.py`): fillets and chamfers, Booleans (boolean, subtract, perforate), everything else. */
  cases: { fixed: 252, open: 123, openRounding: 61, openBoolean: 47, openOther: 15 },
  /** Lines of Rust in the kernel (geometry_engine/src), rounded. */
  kernelLines: 126_000,
  /** The machine every number was measured on. */
  machine: { name: 'MacBook Air M4', ramGb: 24 },
  /** The kernel exams the first rows of the benchmark table come from (geometry_engine/tests/kernel_exam.rs). */
  exam: '2026-12-11',
  /** Kernel exam of 11.12.2026 on Monge 0.15.234: random pairs of bodies, fillets, shells, STEP (the same results as on 04.12.2026 and 20.11.2026). */
  booleans: { ops: 900, valid: 815, apart: 85, refused: 0, invalid: 0, wrong: 0 },
  fillets: { cases: 100, right: 98, refused: 2, wrong: 0, noBody: 25, correctRefusals: 25 },
} as const;

/** Monge's own model that reads tasks said in words (the Monge repository: monge_bridge/mind/monge.mind, the rules
    in monge_words.rs) and its phrase exam, run 12.12.2026 on Monge 0.15.235 (the same totals as on 0.15.234):
    `monge_teach exam --model mind/monge.mind --half look|sealed --rules-first --sure 0.9`, `exam --rules-only`,
    `calibrate --n 4000 --seed 555000111 --rules-first`. The SEALED half is never read phrase by phrase — only its
    totals go here; five of its groups were once printed by the trainer by mistake and were moved to the open half
    (said on the page). `silent` — phrases built otherwise than said. Reading time and the card's speed-up keep the
    versions they were measured on (0.15.215, 0.15.216). */
export const mind = {
  rules: '1.20',
  reader: 'reader7',
  measured: '2026-12-12',
  rev: '0.15.235',
  /** The chat pictures (lib/media.ts `chatShots`): the version and day they were taken. */
  chat: { version: '0.15.235', date: '2026-12-12' },
  /** Kinds of task read in English today (the program's English card, each phrase read by a test) of all kinds. */
  english: { kinds: 18, all: 32 },
  weightsMln: 1.86,
  layers: 4,
  heads: 6,
  width: 192,
  letters: 114,
  fileMb: 7.4,
  readMs: [6, 46],
  gpuSpeedup: 2.6,
  /** The model will not build below this certainty: it asks. */
  sure: 0.9,
  target: 95,
  look: { phrases: 401, right: 394, asked: 7, silent: 0, noAnswer: 37, refused: 37 },
  sealed: { phrases: 395, right: 360, asked: 35, silent: 0, noAnswer: 26, refused: 26 },
  rulesAlone: { phrases: 401, right: 239, silent: 0 },
  generator: { phrases: 4000, right: 3777, asked: 223, silent: 0 },
  /** The open half by sections, in the exam's order. */
  sections: [
    { id: 'exact', phrases: 66, right: 66 },
    { id: 'typos', phrases: 64, right: 64 },
    { id: 'ownWords', phrases: 94, right: 94 },
    { id: 'order', phrases: 26, right: 26 },
    { id: 'numberWords', phrases: 15, right: 15 },
    { id: 'units', phrases: 20, right: 19 },
    { id: 'language', phrases: 46, right: 44 },
    { id: 'followUps', phrases: 40, right: 39 },
    { id: 'steps', phrases: 23, right: 21 },
    { id: 'bodies', phrases: 7, right: 6 },
  ],
} as const;
export type MindSection = (typeof mind.sections)[number]['id'];

export type BenchGroup = 'exam' | 'window' | 'models' | 'scenes';
export const benchGroups: BenchGroup[] = ['exam', 'window', 'models', 'scenes'];

export type BenchId =
  | 'booleans' | 'fillets' | 'refusals' | 'shells' | 'stepExam' | 'stepCorpus'
  | 'bridge' | 'words' | 'libraryPut'
  | 'bearings' | 'tabWashers' | 'keys' | 'hull' | 'rebar' | 'shafts' | 'chamfer' | 'faces' | 'stitch' | 'skin' | 'history' | 'wheel' | 'mixer' | 'ai'
  | 'array' | 'photo' | 'project' | 'brush';

export type Bench = {
  id: BenchId;
  group: BenchGroup;
  ok: boolean;
  /** Seconds. Several values are shown joined: "range" 1.8–2.1, "plus" 0.47 + 0.50, "slash" 0.67 / 0.68. */
  time?: number[];
  join?: 'range' | 'plus' | 'slash';
  /** Peak memory, MB. */
  memory?: number;
  /** The Monge version it was measured on. */
  rev: string;
  /** New since the last update of the site. */
  fresh?: boolean;
};

/** 14.12.2026, Monge 0.15.248 (sheet-metal parts and the sheet tables EN 10131 / 10143 / 10051; since 0.15.237 also pins,
    set screws, retaining rings, ISO 4014 and ISO 7380-1 bolts and screws, hollow sections and rolled beams): the full check —
    1793 passed, 0 failed, 52 ignored, 539 s; the bridge's tests — 206, 98 s. Before that,
    12.12.2026, Monge 0.15.237 (DIN 6885 parallel keys built by the kernel): the full check — 1742 passed, 0 failed, 43
    ignored, 395 s; the bridge's tests — 195, 86 s; new row: the keys (`--test key_build`: 228 sizes × forms A and B,
    3 tests, 0.26 s). Before that, 0.15.236 (tab washers MB built by the kernel): the full check — 1738 passed, 0 failed, 43
    ignored, 388 s; the bridge's tests — 194, 84 s; new row: the tab washers (`--test tab_washer_build`: 21 sizes,
    3 tests, 0.11 s). Before that, 0.15.235 (English replies of Monge): 1734 passed, 327 s; the bridge — 193.
    The rows below keep the version they were measured on.
    11.12.2026, Monge 0.15.234: the full check (1732 passed, 0 failed, 43 ignored, 361 s); the kernel exam and the
    fillet exam run again (`cargo test --release -p geometry_engine --test kernel_exam -- --ignored`: the same counts;
    Booleans 85–224 ms on average by kind of position, the fillet exam 3.6 s); the bridge's tests — 191 now, 85 s;
    new rows: the NIST set of foreign STEP files (`--example step_corpus`: 16 files, 3 834 faces, every face meshed
    in 15 of them, 4 healthy by the strict judge, 13 the same after a round trip, 16 s) and the bearings
    (`--test bearing_build`: 78 sizes whole and in pieces, 5 tests, 2.0 s). Rows not measured again keep their
    version and are no longer marked fresh. Before that —
    04.12.2026, Monge 0.15.202: the kernel exam and the fillet exam run again (the same counts; the fillet exam
    3.6 s); measured again on the kernel's own tests: the hull's joints gate (pro_tools_gates, two chamfers and the
    R30 fillet of 26 edges — 0.41 s), the ribbed bar Ø16 (1.02 s), the cast faucet (69 edges, R1 — 2.7 s), the boat
    hull of 25 stations (2.1 s). The new window (check copy, full screen): the bridge's 128 tests (8.2 s), a plate
    by words, an M16 × 80 real-thread bolt from the chat table to the scene (0.7–2.3 s over three runs, file cached).
    Rows of the old window (the exam of 25.10.2026, shafts, 100 000 bodies, the photo, the brush) could not be run
    again: that program is no longer in the tree — they keep their versions. Before that — 20.11.2026, Monge 0.15.196: the kernel exam (900 Boolean operations, 100 fillets and chamfers, 50 shells, 50 STEP
    round trips), the fillet exam (100 cases with an answer + 25 without one), the rocket hull (stage 2 of the pro
    tools plan), the ribbed bar, the shafts' random test (0.15.161), the plate chamfer (T1 of 25.10.2026, tried again).
    Older rows keep the version they were measured on (exam of 25.10.2026, the faucet 0.15.143, 100 000 bodies
    0.15.144, the brush of Monge Physics 0.15.145). */
export const benchmarks: Bench[] = [
  { id: 'booleans', group: 'exam', ok: true, time: [0.085, 0.224], join: 'range', rev: '0.15.234', fresh: true },
  { id: 'fillets', group: 'exam', ok: true, time: [3.6], rev: '0.15.234', fresh: true },
  { id: 'refusals', group: 'exam', ok: true, rev: '0.15.234', fresh: true },
  { id: 'shells', group: 'exam', ok: true, rev: '0.15.234', fresh: true },
  { id: 'stepExam', group: 'exam', ok: true, rev: '0.15.234', fresh: true },
  { id: 'stepCorpus', group: 'exam', ok: false, time: [16], rev: '0.15.234', fresh: true },
  { id: 'chamfer', group: 'exam', ok: false, time: [0.62], rev: '0.15.196' },
  { id: 'bridge', group: 'window', ok: true, time: [98], rev: '0.15.248', fresh: true },
  { id: 'words', group: 'window', ok: true, rev: '0.15.202' },
  { id: 'libraryPut', group: 'window', ok: true, time: [0.7, 2.3], join: 'range', rev: '0.15.202' },
  { id: 'bearings', group: 'models', ok: true, time: [2.0], rev: '0.15.234', fresh: true },
  { id: 'tabWashers', group: 'models', ok: true, time: [0.11], rev: '0.15.236', fresh: true },
  { id: 'keys', group: 'models', ok: true, time: [0.26], rev: '0.15.237', fresh: true },
  { id: 'hull', group: 'models', ok: true, time: [0.41], rev: '0.15.202' },
  { id: 'rebar', group: 'models', ok: true, time: [1.0], rev: '0.15.202' },
  { id: 'shafts', group: 'models', ok: true, time: [0.0038], rev: '0.15.161' },
  { id: 'mixer', group: 'models', ok: true, time: [2.7], rev: '0.15.202' },
  { id: 'faces', group: 'models', ok: true, time: [0.674, 0.681], join: 'slash', memory: 674, rev: '0.15.4' },
  { id: 'stitch', group: 'models', ok: true, time: [0.47, 0.5], join: 'plus', memory: 142, rev: '0.15.4' },
  { id: 'skin', group: 'models', ok: true, time: [2.1], rev: '0.15.202' },
  { id: 'history', group: 'models', ok: true, time: [0.067], rev: '0.15.4' },
  { id: 'wheel', group: 'models', ok: true, time: [0.2, 0.7], join: 'range', rev: '0.15.20' },
  { id: 'ai', group: 'models', ok: true, rev: '0.15.4' },
  { id: 'array', group: 'scenes', ok: true, time: [0.36], memory: 900, rev: '0.15.144' },
  { id: 'photo', group: 'scenes', ok: true, time: [10], memory: 1700, rev: '0.15.144' },
  { id: 'project', group: 'scenes', ok: true, time: [3], rev: '0.15.144' },
  { id: 'brush', group: 'scenes', ok: true, time: [2.5], rev: '0.15.145' },
];

const units: Record<Locale, { ms: string; s: string; mb: string }> = {
  ru: { ms: 'мс', s: 'с', mb: 'МБ' },
  pl: { ms: 'ms', s: 's', mb: 'MB' },
  en: { ms: 'ms', s: 's', mb: 'MB' },
};

export function fmtNum(locale: Locale, n: number, digits = 0): string {
  return new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

/** 0.674 → "674 мс"; [1.8, 2.1] range → "1,8–2,1 с". Milliseconds when every value is under a second. */
export function fmtTime(locale: Locale, b: Bench): string {
  if (!b.time?.length) return '—';
  const u = units[locale];
  const ms = b.time.every((t) => t < 1);
  const one = (t: number) => (ms ? fmtNum(locale, t * 1000, t < 0.01 ? 1 : 0) : fmtNum(locale, t, Number.isInteger(t) ? 0 : 1));
  const sep = b.join === 'plus' ? ' + ' : b.join === 'slash' ? ' / ' : '–';
  return `${b.time.map(one).join(sep)} ${ms ? u.ms : u.s}`;
}

export function fmtMemory(locale: Locale, mb?: number): string {
  return mb ? `${fmtNum(locale, mb)} ${units[locale].mb}` : '—';
}

/** Plural form for the counts the site shows (Russian and Polish have three). */
export function plural(locale: Locale, n: number, forms: { one: string; few: string; many: string }): string {
  const rule = new Intl.PluralRules(locale).select(n);
  return rule === 'one' ? forms.one : rule === 'few' ? forms.few : forms.many;
}

/** 27.10.2026 for pl / ru (as on a drawing), 27 Oct 2026 for en. */
export function dateShort(locale: Locale, iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (locale === 'en') return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(d);
}
