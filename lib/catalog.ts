import { downloadsOf, fileKey, FORMATS, generation, text, type DlFormat, type DlOption, type DlPage } from '@/lib/downloads';
import type { Locale } from '@/lib/i18n';
import { seedItems, type LibraryItem } from '@/lib/library';
import { SITE_URL } from '@/lib/seo';
import { standardById, standardTitle } from '@/lib/standards';

/* MONGE CATALOG — the library as machine-readable records, one per geometry: the part's ready size (a page of the
   site) in one option (thread cosmetic / real / for printing, a bearing's seals …). Built from the catalogue
   (data/library.json), the checked files (data/downloads.json) and the standards' tables — no data of its own.
   Everything a record says comes from those; what they do not have is left out, never guessed. */

const LOCALES: Locale[] = ['en', 'pl', 'ru'];
const MEDIA: Record<DlFormat, string> = { step: 'model/step', stl: 'model/stl', '3mf': 'model/3mf', glb: 'model/gltf-binary' };

/** A model's id: <part>--<size>--<option> (the parts' and sizes' ids never hold a double hyphen). */
export function modelId(slug: string, page: string, option: string): string {
  return `${slug}--${page}--${option}`;
}

export function parseId(id: string): { slug: string; page: string; option: string } | null {
  const m = /^([a-z0-9-]+?)--([a-z0-9_-]+?)--([a-z0-9-]+)$/.exec(id);
  return m ? { slug: m[1], page: m[2], option: m[3] } : null;
}

type Facts = { d?: number; pitch?: number; l?: number; grip?: number; D?: number; B?: number; thread?: string; allowance?: number; seals?: string; balls?: boolean; shape?: string; ribs?: string; thread_size?: string; a?: number; b?: number; c?: number; s?: number; tabs?: number; h?: number; chamfer?: number; shaft?: [number, number]; form?: string;
  /** a set screw's point: flat (ISO 4026), cone (4027), dog (4028), cup (4029) */
  point?: string;
  /** a retaining ring: as supplied («free») or «seated» in its groove; for a shaft (DIN 471) or a bore (DIN 472); the groove's diameter */
  state?: string; for?: 'shaft' | 'bore'; d2?: number;
  /** a steel section: its designation, wall, web, flange, the mass of a metre by the table */
  section?: string; t?: number; tw?: number; tf?: number; m_per_m?: number };

export type Entry = { item: LibraryItem; page: DlPage; opt: DlOption & { facts?: Facts; sha?: (string | null)[]; params?: Record<string, unknown> } };

let entries: Entry[] | null = null;
let builtFor = -1;

/** Every geometry of the library (built once per load of the data; call ensureDownloads first). */
export function allEntries(): Entry[] {
  if (entries && builtFor === generation) return entries;
  builtFor = generation;
  entries = [];
  for (const item of seedItems) {
    const dl = downloadsOf(item.slug);
    if (!dl) continue;
    for (const page of dl.pages) for (const opt of page.options) entries.push({ item, page, opt });
  }
  return entries;
}

export function entryOf(id: string): Entry | undefined {
  const p = parseId(id);
  if (!p) return undefined;
  return allEntries().find((e) => e.item.slug === p.slug && e.page.id === p.page && e.opt.id === p.option);
}

const fileUrl = (k: string) => `${SITE_URL}/api/files/${k}`;

/** The record of one geometry as the API gives it. `full` — with every file's checksum and the parameters. */
export function record(e: Entry, locale: Locale, full = false) {
  const { item, page, opt } = e;
  const slug = item.slug;
  const dl = downloadsOf(slug)!;
  const id = modelId(slug, page.id, opt.id);
  const label = (l: Locale) => text(page.label, l);
  const name = Object.fromEntries(
    LOCALES.map((l) => [l, `${item.short?.[l] ?? item.title[l]} ${label(l)}${page.options.length > 1 ? ` — ${opt.label[l]}` : ''}`]),
  ) as Record<Locale, string>;
  const f = opt.facts ?? {};
  const files = FORMATS.flatMap((fmt, i) => {
    const bytes = opt.bytes[i];
    if (bytes == null) return [];
    const k = fileKey(slug, page.id, opt.id, fmt);
    return [{ format: fmt, media_type: MEDIA[fmt], url: fileUrl(k), download_url: `${fileUrl(k)}?download=1`, bytes, ...(opt.sha?.[i] ? { sha256: opt.sha[i] } : {}) }];
  });
  const glb = files.find((x) => x.format === 'glb');
  const std = page.std ? standardById(page.std) : undefined;
  const pageUrl = (l: Locale) => `${SITE_URL}/${l}/library/${slug}/${page.id}`;
  return {
    id,
    name: name[locale],
    names: name,
    url: `${pageUrl(locale)}?option=${opt.id}`,
    page_url: pageUrl(locale),
    urls: Object.fromEntries(LOCALES.map((l) => [l, pageUrl(l)])),
    family: { id: slug, name: item.title[locale], url: `${SITE_URL}/${locale}/library/${slug}`, category: item.category },
    size: { id: page.id, label: label(locale), group: text(page.group, locale) },
    option: { id: opt.id, label: opt.label[locale] || null },
    standard: std
      ? { id: std.id, title: standardTitle(std, locale), edition: std.edition, checked: std.checked, table_url: `${SITE_URL}/${locale}/library/standards/${std.slug}` }
      : null,
    standards: (item.standards ?? []).map((sid) => standardById(sid)).filter((s) => s !== undefined).map((s) => ({ id: s.id, table_url: `${SITE_URL}/${locale}/library/standards/${s.slug}` })),
    dimensions: {
      ...(f.d != null && !f.for ? { nominal_diameter_mm: f.d } : {}),
      ...(f.pitch != null ? { thread_pitch_mm: f.pitch } : {}),
      ...(f.thread_size ? { thread_size: f.thread_size } : {}),
      ...(f.l != null ? { length_mm: f.l } : {}),
      ...(f.grip != null ? { grip_mm: f.grip } : {}),
      ...(f.D != null ? { outside_diameter_mm: f.D } : {}),
      ...(f.B != null ? { width_mm: f.B } : {}),
      ...(f.a != null ? { a_mm: f.a } : {}),
      ...(f.b != null ? { b_mm: f.b } : {}),
      ...(f.c != null ? { c_mm: f.c } : {}),
      ...(f.s != null ? { thickness_mm: f.s } : {}),
      ...(f.h != null ? { height_mm: f.h } : {}),
      ...(f.t != null ? { wall_mm: f.t } : {}),
      ...(f.tw != null ? { web_mm: f.tw } : {}),
      ...(f.tf != null ? { flange_mm: f.tf } : {}),
      ...(f.chamfer != null ? { chamfer_mm: f.chamfer } : {}),
      overall_mm: opt.sizeMm,
    },
    thread: f.thread ? { type: f.thread, ...(f.allowance != null ? { print_allowance_mm_per_side: f.allowance } : {}) } : null,
    ...(f.seals ? { bearing: { seals: f.seals, balls_modelled: !!f.balls } } : {}),
    ...(f.shape ? { rebar: { shape: f.shape, ribs: f.ribs ?? 'plain' } } : {}),
    // the bend of the outer tabs is the makers' drawings', not the table's (DIN 5406 gives the flat sizes)
    ...(slug === 'tab-washer-din-5406' ? { tab_washer: { outer_tabs: f.tabs ?? null, tabs_bent_deg: 25, bend_from: "the makers' drawings (Schaeffler, SKF, Aspen)", fits_lock_nut: page.row ? page.row.replace('MB', 'KM') : null } } : {}),
    // a key: the form of its ends (ISO/R 773's drawing), the chamfer Monge made (the smallest of the table's range) and
    // the shafts the table gives it for
    ...(slug === 'key-din-6885'
      ? {
          key: {
            form: f.form ?? null,
            ends: f.form === 'A' ? 'round, radius b/2' : f.form === 'B' ? 'square, vertical edges sharp' : null,
            chamfer_mm: f.chamfer ?? null,
            chamfer_rule: "45°, the smallest of the table's range (Monge's own choice)",
            for_shafts_mm: f.shaft ? { over: f.shaft[0], up_to: f.shaft[1] } : null,
            tolerances_modelled: false,
          },
        }
      : {}),
    // a set screw's point; a retaining ring's shaft or bore and its state; a steel section's designation and the
    // mass of a metre the table gives (the files are a piece of one length)
    ...(f.point ? { set_screw: { point: f.point, standard: page.std ?? null } } : {}),
    ...(f.for
      ? {
          retaining_ring: {
            for: f.for,
            [f.for === 'shaft' ? 'shaft_diameter_mm' : 'bore_diameter_mm']: f.d ?? null,
            groove_diameter_mm: f.d2 ?? null,
            state: f.state ?? null,
            state_means: f.state === 'seated' ? (f.for === 'shaft' ? 'opened to the groove diameter, as it sits on the shaft' : 'pressed to the groove diameter, as it sits in the bore') : 'as supplied (free)',
            outline: "Monge's own rule — the standard leaves the ring's shape to the maker",
          },
        }
      : {}),
    ...(f.section ? { section: { designation: f.section, length_mm: f.l ?? null, mass_kg_per_m: f.m_per_m ?? null, any_length_in_monge: '1 … 12 000 mm' } } : {}),
    material: item.material[locale],
    mass: { kg: opt.massKg, estimated: true, basis: 'mesh volume × 7850 kg/m³ (steel)' },
    bodies: opt.bodies,
    verification: {
      geometry: {
        kernel_body_report: opt.checks[0],
        step_read_back: opt.bytes[0] == null ? null : opt.checks[1],
        stl_closed: opt.bodies > 1 ? null : opt.checks[2],
        method:
          "Monge kernel's validity report of every B-Rep body; the STEP written and read back by Monge with the same faces, edges, vertices and volume; the STL checked for open and doubled edges.",
        monge_version: page.version ?? dl.version,
        checked: page.checked ?? dl.checked,
      },
      standard_table: {
        standards: item.standards ?? [],
        method: "The dimensions come from Monge's tables of the standards, each checked against two published sources; the edition is pinned. Reference data — not a certificate of conformity.",
      },
      physical_tests: { done: false, note: 'No physical part was made or tested.' },
      ...(opt.print
        ? {
            print: {
              method: "Monge's layer-by-layer print check for FDM: 0.4 mm nozzle (walls ≥ 0.8 mm), 0.2 mm layers, overhangs to 45° and reaching ≤ 3 mm without support.",
              lies: opt.print.up === '-y' ? 'head down' : 'as it stands',
              no_support_needed: opt.print.ok,
              thinnest_wall_mm: opt.print.wall,
              longest_overhang_mm: opt.print.reach,
              pla_g: opt.print.pla,
            },
          }
        : {}),
    },
    image: page.image
      ? { url: fileUrl(`downloads/${slug}/${page.id}/${slug}-${page.id}.webp`), of: 'this size (its default option), rendered from its geometry by Monge', width: 1200, height: 900 }
      : { url: `${SITE_URL}${item.image}`, of: 'the part family (a representative size)', width: 1200, height: 900 },
    glb: glb ? glb.url : null,
    viewer_url: pageUrl(locale),
    files,
    license: { url: `${SITE_URL}/${locale}/license`, summary: 'Free, commercial use included; the files themselves may not be resold or redistributed.' },
    ...(full ? { parameters: opt.params ?? null } : {}),
  };
}

// ── search ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** The words that name a part, in three languages and the trade's usage → the parts they can mean. */
const FAMILY_RAW: [string, string[]][] = [
  [String.raw`\b(?:iso\s*4017|din\s*933|hex(?:agon)?[\s-]*(?:head)?[\s-]*(?:bolt|screw)|bolts?|болт\p{L}*|sruba\s+sze\p{L}*|śruba\s+sze\p{L}*|łbem\s+sześ\p{L}*|lbem\s+szes\p{L}*)\b`, ['bolt-iso-4017']],
  [String.raw`\b(?:iso\s*4762|din\s*912|socket[\s-]*head|cap[\s-]*screws?|allen|imbus\p{L}*|винт\p{L}*|łbem\s+walc\p{L}*|lbem\s+walc\p{L}*)\b`, ['screw-iso-4762']],
  [String.raw`\b(?:śrub\p{L}*|srub\p{L}*|screws?)\b`, ['bolt-iso-4017', 'screw-iso-4762']],
  [String.raw`\b(?:iso\s*4032|din\s*934|hex(?:agon)?\s*nuts?|nuts?|гайк\p{L}*|nakrętk\p{L}*|nakretk\p{L}*)\b`, ['nut-iso-4032', 'lock-nut-din-981']],
  [String.raw`\b(?:din\s*981|km\s*\d+|lock[\s-]*nuts?|шлицев\p{L}*|łożyskow\p{L}*\s+nakr\p{L}*|nakr\p{L}*\s+łożysk\p{L}*)\b`, ['lock-nut-din-981']],
  [String.raw`\b(?:iso\s*7089|din\s*125|washers?|шайб\p{L}*|podkładk\p{L}*|podkladk\p{L}*)\b`, ['washer-iso-7089']],
  [String.raw`\b(?:din\s*5406|iso\s*2982(?:-2)?|mb\s*\d+|tab[\s-]*washers?|стопорн\p{L}*\s+шайб\p{L}*|шайб\p{L}*\s+стопорн\p{L}*|многолапчат\p{L}*|podkładk\p{L}*\s+zabezpiecz\p{L}*|podkladk\p{L}*\s+zabezpiecz\p{L}*)\b`, ['tab-washer-din-5406']],
  // a key, not the keyway (шпоночный паз, rowek wpustowy, keyway — the shaft's)
  [String.raw`\b(?:din\s*6885(?:-1)?|iso\s*773|parallel[\s-]*keys?|feather[\s-]*keys?|keys?|шпонк\p{L}*|wpust(?:y|u|em|ów|ow|ami|ach|om)?|passfeder\p{L}*)\b`, ['key-din-6885']],
  [String.raw`\b(?:iso\s*15|bearings?|подшипник\p{L}*|łożysk\p{L}*|lozysk\p{L}*|60\d\d|62\d\d|63\d\d)\b`, ['bearing-iso-15']],
  [String.raw`\b(?:shafts?|axles?|вал\p{L}*|ос[ьи]|wał\p{L}*|wal\p{L}*|oś)\b`, ['shaft']],
  [String.raw`\b(?:en\s*10080|rebars?|reinforc\p{L}*|арматур\p{L}*|pręt\p{L}*|pret\p{L}*|zbroj\p{L}*|b500[abc]?)\b`, ['rebar-en-10080']],
  [String.raw`\b(?:bolted\s*joints?|joints?|соединени\p{L}*|połączeni\p{L}*|polaczeni\p{L}*)\b`, ['bolt-joint-iso-4017']],
  // a bolt with a plain shank: named by its standard (DIN 931) or by its partial thread
  [String.raw`\b(?:iso\s*4014|din\s*931|part(?:ly|ial(?:ly)?)?[\s-]*thread\p{L}*|неполн\p{L}*\s+резьб\p{L}*|niepełn\p{L}*\s+gwint\p{L}*|niepeln\p{L}*\s+gwint\p{L}*|gwint\p{L}*\s+częściow\p{L}*|gwint\p{L}*\s+czesciow\p{L}*)\b`, ['bolt-iso-4014']],
  [String.raw`\b(?:iso\s*7380(?:-1)?|button[\s-]*head\p{L}*|полукругл\p{L}*|półokrągł\p{L}*|polokragl\p{L}*|soczewkow\p{L}*|półkulist\p{L}*|polkulist\p{L}*)\b`, ['screw-iso-7380-1']],
  [String.raw`\b(?:iso\s*402[6-9]|din\s*91[3-6]|set[\s-]*screws?|grub[\s-]*screws?|установочн\p{L}*|dociskow\p{L}*|bez\s*łbow\p{L}*|bez\s*lbow\p{L}*)\b`, ['set-screw-iso-4026', 'set-screw-iso-4027', 'set-screw-iso-4028', 'set-screw-iso-4029']],
  [String.raw`\b(?:iso\s*2338|din\s*7|dowel[\s-]*pins?|parallel[\s-]*pins?|pins?|штифт\p{L}*|kołk\p{L}*|kolk\p{L}*|kołek|kolek)\b`, ['pin-iso-2338']],
  // a retaining ring (not a bearing's ring, not the tab washer «стопорная шайба»)
  [String.raw`\b(?:din\s*47[12]|retaining[\s-]*rings?|circlips?|snap[\s-]*rings?|стопорн\p{L}*\s+кольц\p{L}*|кольц\p{L}*\s+стопорн\p{L}*|pierście\p{L}*\s+osadcz\p{L}*|pierscie\p{L}*\s+osadcz\p{L}*|seeger\p{L}*|segering\p{L}*)\b`, ['retaining-ring-din-471', 'retaining-ring-din-472']],
  [String.raw`\b(?:en\s*10210(?:-2)?|hollow[\s-]*sections?|rhs|shs|профильн\p{L}*|profil\p{L}*\s+zamkni\p{L}*|kształtownik\p{L}*\s+zamkni\p{L}*|ksztaltownik\p{L}*\s+zamkni\p{L}*|rur\p{L}*\s+(?:kwadrat|prostok)\p{L}*)\b`, ['hollow-section-en-10210-2']],
  [String.raw`\b(?:ipe\s*\d*)\b`, ['beam-ipe-en-10365']],
  [String.raw`\b(?:hea\s*\d*|he\s*\d+\s*a)\b`, ['beam-hea-en-10365']],
  [String.raw`\b(?:heb\s*\d*|he\s*\d+\s*b)\b`, ['beam-heb-en-10365']],
  [String.raw`\b(?:en\s*10365|i[\s-]*beams?|h[\s-]*beams?|wide[\s-]*flange\p{L}*|двутавр\p{L}*|dwuteown\p{L}*)\b`, ['beam-ipe-en-10365', 'beam-hea-en-10365', 'beam-heb-en-10365']],
  [String.raw`\b(?:upe\s*\d*|din\s*1026(?:-2)?|channels?|швеллер\p{L}*|ceownik\p{L}*)\b`, ['channel-upe-din-1026-2']],
  [String.raw`\b(?:en\s*10056(?:-1)?|equal[\s-]*(?:leg[\s-]*)?angles?|angles?|уголок|уголк\p{L}*|kątownik\p{L}*|katownik\p{L}*)\b`, ['angle-en-10056-1']],
];

const SECTIONS = ['hollow-section-en-10210-2', 'beam-ipe-en-10365', 'beam-hea-en-10365', 'beam-heb-en-10365', 'channel-upe-din-1026-2', 'angle-en-10056-1'];
const SET_SCREWS = ['set-screw-iso-4026', 'set-screw-iso-4027', 'set-screw-iso-4028', 'set-screw-iso-4029'];
const RINGS = ['retaining-ring-din-471', 'retaining-ring-din-472'];
/** The old DIN numbers of the ISO standards the parts are built by. */
const DIN_AS_ISO: Record<string, string> = { 'DIN 933': 'ISO 4017', 'DIN 931': 'ISO 4014', 'DIN 912': 'ISO 4762', 'DIN 934': 'ISO 4032', 'DIN 125': 'ISO 7089', 'DIN 913': 'ISO 4026', 'DIN 914': 'ISO 4027', 'DIN 915': 'ISO 4028', 'DIN 916': 'ISO 4029' };
/** A part's standard is the one asked: the same, its part («ISO 7380» → ISO 7380-1, «EN 10210» → EN 10210-2), or the
    family of one table of it («EN 10365» → EN 10365 IPE / HEA / HEB). */
const stdIs = (sid: string, asked: string) => {
  const n = sid.replace(/\s+/g, ' ').toUpperCase();
  return n === asked || n.startsWith(`${asked}-`) || n.replace(/ (?:IPE|HEA|HEB)$/, '') === asked;
};
/** A section's designation as the pages' rows have it: «IPE 200», «HEB 300», «100 × 100 × 5», «L 50 × 50 × 5». */
export function sectionOf(s: string, families: string[]): string | undefined {
  const be = /(?<![\p{L}])(ipe|hea|heb|upe)\s*(\d{2,4})(?![\p{N}])/u.exec(s);
  if (be) return `${be[1].toUpperCase()} ${be[2]}`;
  const he = /(?<![\p{L}])he\s*(\d{2,4})\s*([ab])(?![\p{L}])/u.exec(s);
  if (he) return `HE${he[2].toUpperCase()} ${he[1]}`;
  const n = (x: string) => String(num(x));
  if (families.includes('angle-en-10056-1')) {
    const a = /(?<![\p{N}.])(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)(?:\s*x\s*(\d+(?:\.\d+)?))?(?![\p{N}])/u.exec(s);
    if (a && a[3]) return `L ${n(a[1])} × ${n(a[2])} × ${n(a[3])}`;
    // «50x5» — a leg and its thickness; «50x50» — both legs, any thickness
    if (a) return num(a[1]) === num(a[2]) ? `L ${n(a[1])} × ${n(a[2])} ×` : `L ${n(a[1])} × ${n(a[1])} × ${n(a[2])}`;
  }
  if (families.includes('hollow-section-en-10210-2')) {
    const h = /(?<![\p{N}.])(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)(?:\s*x\s*(\d+(?:\.\d+)?))?(?![\p{N}])/u.exec(s);
    // the table puts the larger side first; without a wall — every wall of that outline
    if (h) {
      const [a, b] = [num(h[1]), num(h[2])].sort((x, y) => y - x);
      return h[3] ? `${a} × ${b} × ${n(h[3])}` : `${a} × ${b} ×`;
    }
  }
  return undefined;
}

const FAMILY_WORDS: [RegExp, string[]][] = FAMILY_RAW.map(([src, fams]) => [new RegExp(`(?<![\\p{L}\\p{N}])(?:${src.replace(/\\b/g, '')})(?![\\p{L}\\p{N}])`, 'iu'), fams]);

export type Query = {
  q: string;
  families: string[];
  d?: number;
  l?: number;
  bearing?: string;
  seals?: string;
  balls?: boolean;
  km?: string;
  mb?: string;
  /** a key's section b × h («8x7») */
  key?: string;
  form?: 'A' | 'B';
  /** the shaft a key is asked for (mm) */
  shaft?: number;
  /** a set screw's point */
  point?: 'flat' | 'cone' | 'dog' | 'cup';
  /** a retaining ring as supplied or seated in its groove */
  state?: 'free' | 'seated';
  /** a steel section's designation as the pages' rows have it («IPE 200», «100 × 100 × 5»; ending «×» — any wall) */
  section?: string;
  thread?: 'cosmetic' | 'exact' | 'print';
  format?: DlFormat;
  standard?: string;
};

const num = (s: string) => Number(s.replace(',', '.'));

/** A free-text query read as an engineer means it: «ISO 4017 M12x60 real thread STEP», «подшипник 6204 2RS», «rebar Ø16». */
export function parseQuery(raw: string, filters: Partial<Query> = {}): Query {
  // one spelling: lower case, the × of «M12 × 60» and its look-alikes as x, a comma decimal as a point
  const s = raw
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[×хх*]/g, 'x')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s+/g, ' ')
    .trim();
  const q: Query = { q: raw, families: [] };
  for (const [re, fams] of FAMILY_WORDS) if (re.test(s)) for (const f of fams) if (!q.families.includes(f)) q.families.push(f);
  // bolt / screw words beat the plain «śruba»
  if (q.families.includes('screw-iso-4762') && /łbem\s+walc|lbem\s+walc|imbus|socket|cap[\s-]*screw|винт|4762|912/.test(s)) q.families = q.families.filter((f) => f !== 'bolt-iso-4017' || /4017|933|bolt|болт|sześ|szes/.test(s));
  if (q.families.includes('lock-nut-din-981') && /\bkm\s*\d|981|lock|шлицев|łożysk\w*\s+nakr/.test(s)) q.families = q.families.filter((f) => f !== 'nut-iso-4032' || /4032|934/.test(s));
  else q.families = q.families.filter((f) => f !== 'lock-nut-din-981' || /\bkm\s*\d|981|lock|шлицев/.test(s));
  // a four-digit number alone says «bearing» only when nothing else is named (the 6000 of «rebar 12 6000» is a length)
  const brgWord = /подшипник|łożysk|lozysk|bearing|iso\s*15\b/.test(s);
  if (q.families.includes('bearing-iso-15') && !brgWord && q.families.length > 1) q.families = q.families.filter((f) => f !== 'bearing-iso-15');
  const std = /\b(iso|din|en)\s*(\d{2,5}(?:-\d)?)\b/.exec(s);
  if (std) q.standard = `${std[1].toUpperCase()} ${std[2]}`;
  if (q.standard && DIN_AS_ISO[q.standard]) q.standard = DIN_AS_ISO[q.standard];
  // a bolt with a partial thread named: not the fully threaded ISO 4017 (unless that is named too)
  if (q.families.includes('bolt-iso-4014')) q.families = q.families.filter((f) => f !== 'bolt-iso-4017' || /4017|933/.test(s));
  // a button head or a set screw named: not the cap screw or the bolt of the plain «screw» / «винт» / «śruba»
  if (q.families.some((f) => f === 'screw-iso-7380-1' || SET_SCREWS.includes(f))) q.families = q.families.filter((f) => !['screw-iso-4762', 'bolt-iso-4017'].includes(f) || /4762|912|4017|933|cap[\s-]*screw|łbem\s+walc|lbem\s+walc/.test(s));
  if (q.families.some((f) => SET_SCREWS.includes(f))) {
    const pt = /плоск|flat|płask|plask|4026|din\s*913/.test(s) ? 'flat' : /коническ|конус|cone|stożk|stozk|4027|din\s*914/.test(s) ? 'cone' : /цапф|dog|czop|4028|din\s*915/.test(s) ? 'dog' : /засверл|cup|wgłęb|wgleb|4029|din\s*916/.test(s) ? 'cup' : undefined;
    if (pt) {
      q.point = pt;
      const keep = `set-screw-iso-${4026 + ['flat', 'cone', 'dog', 'cup'].indexOf(pt)}`;
      q.families = q.families.filter((f) => !SET_SCREWS.includes(f) || f === keep);
    }
  }
  // a retaining ring: DIN 471 on a shaft, DIN 472 in a bore; the shaft named is the one it goes on
  if (q.families.some((f) => RINGS.includes(f))) {
    if (/472|bore|hole|internal|отверст|внутрен|otwor|wewn/.test(s) && !/471/.test(s)) q.families = q.families.filter((f) => f !== 'retaining-ring-din-471');
    else if (/471|shaft|external|вал|наружн|wał|zewn/.test(s)) q.families = q.families.filter((f) => f !== 'retaining-ring-din-472');
    q.families = q.families.filter((f) => f !== 'shaft');
    if (/канавк|seated|installed|w\s+rowku|osadzon/.test(s)) q.state = 'seated';
    else if (/свободн|free|supplied|swobodn/.test(s)) q.state = 'free';
  }
  // M12x60, M12 x 60, M12-60, M12 60, M(14)x40
  // the length is a number of its own: «M24 3MF» has none (the 3 is the format's)
  const m = /(?<![\p{L}\p{N}])[mм]\s*\(?(\d+(?:\.\d+)?)\)?(?:\s*(?:x|-|\s)\s*(\d+(?:\.\d+)?)(?![\p{L}\p{N}.]))?/u.exec(s);
  if (m) {
    q.d = num(m[1]);
    if (m[2]) q.l = num(m[2]);
  }
  const km = /\bkm\s*(\d+)\b/.exec(s);
  if (km) q.km = `KM${km[1]}`;
  const mb = /\bmb\s*(\d+)\b/.exec(s);
  if (mb) q.mb = `MB${mb[1]}`;
  // a tab washer named: not the flat washer ISO 7089 (unless that is named too); «a washer for KM4» is MB4
  if (q.families.includes('tab-washer-din-5406')) {
    q.families = q.families.filter((f) => f !== 'washer-iso-7089' || /7089|din\s*125/.test(s));
    if (q.km && /шайб|washer|podkładk|podkladk/.test(s)) {
      q.mb = q.mb ?? `MB${q.km.slice(2)}`;
      q.km = undefined;
      q.families = q.families.filter((f) => f !== 'lock-nut-din-981');
    }
  }
  // a key: b × h × l («8x7x40», «8 x 7 x 40»), its form (A, B; «DIN 6885 A 8x7x40»), the shaft it is for («на вал 25»)
  const ksz = /(?<![\p{L}\p{N}.])(\d+)\s*x\s*(\d+)(?:\s*x\s*(\d+(?:\.\d+)?))?(?![\p{N}])/u.exec(s);
  if ((!q.families.length && ksz?.[3]) || (filters.key && !q.families.includes('key-din-6885'))) q.families.push('key-din-6885');
  if (q.families.includes('key-din-6885')) {
    // a shaft named with a key is the shaft it goes on, not the shaft family (unless its keyway is asked)
    if (!/шпоночн|keyway|wpustow/.test(s)) q.families = q.families.filter((f) => f !== 'shaft');
    if (ksz) {
      q.key = `${ksz[1]}x${ksz[2]}`;
      if (ksz[3]) q.l = num(ksz[3]);
    }
    const fm =
      /(?:форм\p{L}*|forma?|typ|type|ausf\p{L}*|исполнени\p{L}*)\s*([abаб])(?![\p{L}])/u.exec(s) ??
      /(?:din\s*6885(?:-1)?|\d+x\d+x\d+(?:\.\d+)?)\s*([abаб])(?![\p{L}])/u.exec(s);
    if (fm) q.form = /[aа]/.test(fm[1]) ? 'A' : 'B';
    else if (/скругл|round(?:ed)?\s+ends?|zaokrągl|zaokragl/.test(s)) q.form = 'A';
    else if (/прям\p{L}*\s+конц|square\s+ends?|prost\p{L}*\s+końc|prost\p{L}*\s+konc/u.test(s)) q.form = 'B';
    const sh =
      /(?:вал\p{L}*|shafts?|wał\p{L}*|wal\p{L}*|ø|⌀|\bd)\s*(?:ø|⌀|d)?\s*(\d+(?:\.\d+)?)/u.exec(s) ??
      /(?<![\p{L}\p{N}.x])(\d+(?:\.\d+)?)\s*(?:mm|мм)?\s*(?:shaft|вал)/u.exec(s);
    if (sh) q.shaft = num(sh[1]);
    q.d = undefined;
  }
  // a bearing's designation: any four or five digits once a bearing is meant — 6999 is asked, and is not there
  const brg = /(?<![\p{L}\p{N}.])(\d{4,5})(?![\p{N}])/u.exec(s);
  if (brg && q.families.includes('bearing-iso-15')) q.bearing = brg[1];
  if (/2\s*rs\b|\brs\b|уплотн|uszczel|sealed/.test(s)) q.seals = '2rs';
  else if (/2\s*z\b|\bzz\b|защитн|blaszk|shield/.test(s)) q.seals = '2z';
  else if (/\bopen\b|открыт|otwart/.test(s)) q.seals = 'open';
  if (/ball|шарик|kulk/.test(s)) q.balls = true;
  // rebar: Ø16, d16, fi16, «арматура 16»
  if (q.families.includes('rebar-en-10080')) {
    const r = /(?:ø|⌀|\bfi|\bd|\bdiam\w*|\bдиаметр\w*)\s*(\d+)/.exec(s) ?? /\b(\d{1,2})\b/.exec(s.replace(/\b(?:en\s*)?10080\b|b500\w?/g, ''));
    if (r) q.d = num(r[1]);
    const len = /\b(300|6000|12000)\b/.exec(s);
    if (len) q.l = num(len[1]);
  }
  // the numbers of a part without a thread: the standards' own numbers and a pin's tolerance (m6, h8) are not sizes
  const bare = s.replace(/\b(?:iso|din|en)\s*\d{1,5}(?:-\d)?\b/g, ' ').replace(/(?<![\p{L}])[mh]\s*\d+(?![\p{N}.x])/gu, ' ');
  if (q.families.includes('pin-iso-2338')) {
    // a pin: d × l («штифт 6x30», «pin Ø6 x 20», «kołek 8 m6 x 40»)
    const pm = /(?<![\p{L}\p{N}.])(?:ø|⌀|d)?\s*(\d+(?:\.\d+)?)(?:\s*x\s*(\d+(?:\.\d+)?))?(?![\p{N}])/u.exec(bare);
    if (pm) {
      q.d = num(pm[1]);
      q.l = pm[2] ? num(pm[2]) : undefined;
    }
  }
  if (q.families.some((f) => RINGS.includes(f))) {
    // a ring: the shaft's or the bore's diameter («кольцо DIN 471 20», «circlip 20x1.2», «на вал 25»)
    const rd = /(?<![\p{L}\p{N}.])(?:ø|⌀|d)?\s*(\d+(?:\.\d+)?)(?![\p{N}])/u.exec(bare);
    q.d = rd ? num(rd[1]) : undefined;
    q.l = undefined;
  }
  if (q.families.length && q.families.every((f) => SECTIONS.includes(f))) {
    // a section: its designation; the files are one length (Monge cuts any), so a length asked is not a difference
    q.section = sectionOf(s, q.families);
    q.d = undefined;
    q.l = undefined;
  }
  if (/печат|druk|print|\b3d\b|fdm/.test(s)) q.thread = 'print';
  else if (/настоящ|реальн|rzeczywist|\breal\b|exact|model(?:l)?ed thread|helical/.test(s)) q.thread = 'exact';
  else if (/условн|umown|cosmetic|simplif|plain thread/.test(s)) q.thread = 'cosmetic';
  const fmt = /\b(step|stp|stl|3mf|glb|gltf)\b/.exec(s);
  if (fmt) q.format = (fmt[1] === 'stp' ? 'step' : fmt[1] === 'gltf' ? 'glb' : fmt[1]) as DlFormat;
  const out = { ...q, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')) } as Query;
  if (out.standard && DIN_AS_ISO[out.standard]) out.standard = DIN_AS_ISO[out.standard];
  // a size b × h (× l) given for a section family is its outline, not a key's section
  if (out.key && out.families.length && out.families.every((f) => SECTIONS.includes(f))) {
    out.section = sectionOf(`${out.key}${out.l != null ? `x${out.l}` : ''}`, out.families);
    out.key = undefined;
    out.l = undefined;
  }
  return out;
}

const SIZE_FAMILIES = ['bolt-iso-4017', 'screw-iso-4762', 'nut-iso-4032', 'washer-iso-7089', 'bolt-joint-iso-4017'];

/** What a geometry has against what was asked: [matched, differences in words]. */
function compare(e: Entry, q: Query): { ok: boolean; diff: string[]; score: number } {
  const f = e.opt.facts ?? {};
  const diff: string[] = [];
  let score = 0;
  const slug = e.item.slug;
  if (q.families.length && !q.families.includes(slug)) return { ok: false, diff: ['other part'], score: -1e9 };
  if (q.standard && !(e.item.standards ?? []).some((s) => stdIs(s, q.standard!))) return { ok: false, diff: ['other standard'], score: -1e9 };
  if (q.d != null) {
    if (f.d === q.d) score += 10;
    else diff.push(f.d != null ? `diameter ${f.d} instead of ${q.d}` : 'no diameter');
  }
  if (q.l != null) {
    if (f.l === q.l || f.grip === q.l) score += 8;
    else diff.push(f.l != null ? `length ${f.l} instead of ${q.l}` : f.grip != null ? `grip ${f.grip} instead of ${q.l}` : 'no such length');
  }
  if (q.bearing) {
    if (e.page.row === q.bearing) score += 10;
    else diff.push(`bearing ${e.page.row} instead of ${q.bearing}`);
  }
  if (q.km) {
    if (e.page.row === q.km) score += 10;
    else diff.push(`${e.page.row} instead of ${q.km}`);
  }
  if (q.mb) {
    if (e.page.row === q.mb) score += 10;
    else diff.push(`${e.page.row} instead of ${q.mb}`);
  }
  if (q.key) {
    if (e.page.row === q.key) score += 10;
    else diff.push(e.page.row ? `key ${e.page.row} instead of ${q.key}` : 'no key size');
  }
  if (q.form) {
    if (f.form === q.form) score += 4;
    else diff.push(f.form ? `form ${f.form} instead of ${q.form}` : 'no form');
  }
  if (q.shaft != null) {
    if (f.shaft && q.shaft > f.shaft[0] && q.shaft <= f.shaft[1]) score += 10;
    else diff.push(f.shaft ? `for shafts over ${f.shaft[0]} up to ${f.shaft[1]} mm, not Ø${q.shaft}` : 'no shaft range');
  }
  if (q.point) {
    if (f.point === q.point) score += 6;
    else diff.push(f.point ? `point ${f.point} instead of ${q.point}` : 'no point');
  }
  if (q.state) {
    if (f.state === q.state) score += 3;
    else diff.push(f.state ? `${f.state} instead of ${q.state}` : 'no free / seated state');
  }
  if (q.section) {
    const row = e.page.row ?? '';
    if (row === q.section || (q.section.endsWith('×') && row.startsWith(q.section))) score += 10;
    else diff.push(row ? `${row} instead of ${q.section.replace(/ ×$/, '')}` : 'no section');
  }
  if (q.seals) {
    if (f.seals?.toLowerCase() === q.seals || (q.seals === 'open' && f.seals === 'open')) score += 4;
    else diff.push(`seals ${f.seals} instead of ${q.seals}`);
  }
  if (q.balls != null) {
    if (!!f.balls === q.balls) score += 2;
    else diff.push(q.balls ? 'without balls modelled' : 'with balls');
  }
  if (q.thread) {
    if (f.thread === q.thread) score += 6;
    else diff.push(f.thread ? `thread ${f.thread} instead of ${q.thread}` : 'no thread option');
  }
  if (q.format) {
    const i = FORMATS.indexOf(q.format);
    if (e.opt.bytes[i] != null) score += 2;
    else diff.push(`no ${q.format.toUpperCase()} in this option`);
  }
  // without a thread asked: the real thread first, then cosmetic, the print option last
  if (!q.thread) score += f.thread === 'exact' ? 0.3 : f.thread === 'cosmetic' ? 0.2 : f.thread === 'print' ? 0 : 0.25;
  if (!q.seals && f.seals) score += f.seals === '2Z' ? 0.2 : 0;
  if (!q.form && f.form) score += f.form === 'A' ? 0.1 : 0;
  if (!q.state && f.state) score += f.state === 'free' ? 0.1 : 0;
  // among the nearest: the closest size and length first (M12 × 61 → M12 × 60, M12 × 65; M13 × 60 → M12, M14)
  const kb = q.key ? q.key.split('x').map(Number) : null;
  const far =
    (q.d != null && f.d != null ? Math.abs(f.d - q.d) / 10 : 0) +
    (q.l != null && (f.l ?? f.grip) != null ? Math.abs((f.l ?? f.grip)! - q.l) / 100 : 0) +
    // a key of another section: the nearest b × h first (8 × 8 → 8 × 7)
    (kb && f.b != null && f.h != null ? (Math.abs(f.b - kb[0]) + Math.abs(f.h - kb[1])) / 10 : 0);
  return { ok: diff.length === 0, diff, score: score - diff.length * 5 - far };
}

export type SearchResult = { match: 'exact' | 'not_found' | 'browse'; query: Query; total: number; results: { entry: Entry; diff: string[] }[]; notes: string[] };

/** Exact geometries first; with none — `not_found` and the nearest, each with what differs. */
export function search(q: Query): SearchResult {
  const notes: string[] = [];
  const asked = q.d != null || q.l != null || q.bearing || q.km || q.mb || q.key || q.form || q.shaft != null || q.thread || q.seals || q.format || q.families.length || q.standard || q.section || q.point || q.state;
  if (!asked) return { match: 'browse', query: q, total: 0, results: [], notes: ['Nothing in the query names a part or a size: try «ISO 4017 M12x60», «6204-2RS», «rebar Ø16».'] };
  let pool = allEntries();
  if (!q.families.length && q.d != null && !q.bearing && !q.km && !q.mb) pool = pool.filter((e) => SIZE_FAMILIES.includes(e.item.slug));
  // a standard alone names the part it is the main standard of (ISO 4017 → the bolt, not the joint that also uses it);
  // a standard that is no part's main one (ISO 261, ISO 7089 in a joint) still finds every part built by it
  if (q.standard && !q.families.length) {
    const main = pool.filter((e) => stdIs(e.item.standards?.[0] ?? '', q.standard!));
    if (main.length) pool = main;
  }
  const scored = pool.map((e) => ({ entry: e, ...compare(e, q) })).filter((x) => x.score > -1e8);
  const exact = scored.filter((x) => x.ok).sort((a, b) => b.score - a.score);
  if (exact.length) return { match: 'exact', query: q, total: exact.length, results: exact.map((x) => ({ entry: x.entry, diff: [] })), notes };
  const near = scored.filter((x) => x.diff.length <= 2 && x.score > 0).sort((a, b) => b.score - a.score || a.diff.length - b.diff.length);
  notes.push('No geometry has everything asked. The nearest are listed with what differs — none of them is the one asked for.');
  return { match: 'not_found', query: q, total: near.length, results: near.map((x) => ({ entry: x.entry, diff: x.diff })), notes };
}
