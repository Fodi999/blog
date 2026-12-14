import type { Locale } from '@/lib/i18n';
import tables from '@/data/standards.json';

/* The standards tables of Monge — the same numbers the program builds its library parts by
   (geometry_engine::standards in the Monge repository: every table checked against two sources, edition pinned).
   data/standards.json is written from the program; titles in three languages and units live here. */

export type Family = 'fasteners' | 'bearings' | 'shafts' | 'reinforcement' | 'steel';
export const families: Family[] = ['reinforcement', 'fasteners', 'bearings', 'shafts', 'steel'];

type Cell = string | number | boolean | null | number[] | string[];

export type StandardTable = {
  id: string;
  slug: string;
  family: Family;
  /** The program's own title (English). */
  title: string;
  edition: string;
  checked: string | null;
  columns: string[];
  rows: Record<string, Cell>[];
  sources: string[];
  /** Library items built by this table. */
  usedBy: string[];
};

export const standards = tables as unknown as StandardTable[];

export function getStandard(slug: string): StandardTable | undefined {
  return standards.find((s) => s.slug === slug);
}

export function standardById(id: string): StandardTable | undefined {
  return standards.find((s) => s.id === id);
}

export const totalRows = standards.reduce((n, s) => n + s.rows.length, 0);

type L10n = Record<Locale, string>;

/** Short titles of the tables. */
export const standardTitles: Record<string, L10n> = {
  'ISO 261': {
    ru: 'Метрическая резьба общего назначения — крупный шаг',
    pl: 'Gwint metryczny ogólnego przeznaczenia — skok zwykły',
    en: 'ISO metric screw threads — coarse pitch',
  },
  'ISO 261 fine': {
    ru: 'Метрическая резьба — мелкие шаги, 3…100 мм',
    pl: 'Gwint metryczny — skoki drobne, 3…100 mm',
    en: 'ISO metric screw threads — fine pitches, 3…100 mm',
  },
  'ISO 2306': {
    ru: 'Свёрла под резьбу с крупным шагом',
    pl: 'Wiertła pod gwint o skoku zwykłym',
    en: 'Tap drills for the coarse thread',
  },
  'ISO 273': {
    ru: 'Отверстия под болты и винты — точный, средний и грубый ряд',
    pl: 'Otwory przejściowe pod śruby — szereg dokładny, średni i zgrubny',
    en: 'Clearance holes for bolts and screws — fine, medium, coarse',
  },
  'ISO 7089': {
    ru: 'Шайбы плоские, нормальный ряд, класс точности A',
    pl: 'Podkładki płaskie, szereg normalny, klasa A',
    en: 'Plain washers, normal series, product grade A',
  },
  'ISO 4017': {
    ru: 'Болты с шестигранной головкой, резьба до головки',
    pl: 'Śruby z łbem sześciokątnym, gwint na całej długości',
    en: 'Hexagon head screws, fully threaded',
  },
  'ISO 4032': {
    ru: 'Гайки шестигранные, тип 1',
    pl: 'Nakrętki sześciokątne, typ 1',
    en: 'Hexagon nuts, style 1',
  },
  'ISO 4762': {
    ru: 'Винты с цилиндрической головкой и шестигранным углублением',
    pl: 'Śruby z łbem walcowym i gniazdem sześciokątnym',
    en: 'Hexagon socket head cap screws',
  },
  'ISO 15': {
    ru: 'Шарикоподшипники радиальные однорядные, серии 60, 62, 63 — основные размеры',
    pl: 'Łożyska kulkowe zwykłe jednorzędowe, serie 60, 62, 63 — wymiary główne',
    en: 'Deep groove ball bearings, series 60, 62, 63 — boundary dimensions',
  },
  'DIN 5418': {
    ru: 'Монтажные размеры подшипников: заплечики вала и корпуса, радиус галтели',
    pl: 'Wymiary montażowe łożysk: odsadzenia wału i oprawy, promień',
    en: 'Mounting dimensions of bearings: shaft and housing shoulders, fillet',
  },
  'ISO 492': {
    ru: 'Допуски радиальных подшипников нормального класса',
    pl: 'Tolerancje łożysk poprzecznych klasy normalnej',
    en: 'Tolerances of radial bearings, Normal class',
  },
  'DIN 981': {
    ru: 'Гайки шлицевые KM0…KM20',
    pl: 'Nakrętki łożyskowe KM0…KM20',
    en: 'Bearing lock nuts KM0…KM20',
  },
  'DIN 5406': {
    ru: 'Шайбы стопорные многолапчатые MB0…MB20',
    pl: 'Podkładki zabezpieczające MB0…MB20',
    en: 'Tab washers MB0…MB20',
  },
  'ISO 286': {
    ru: 'Допуски и посадки: квалитеты IT5…IT11 и основные отклонения',
    pl: 'Tolerancje i pasowania: klasy IT5…IT11 i odchyłki podstawowe',
    en: 'Limits and fits: grades IT5…IT11 and fundamental deviations',
  },
  'DIN 471': {
    ru: 'Кольца стопорные для валов — канавки, 3…100 мм',
    pl: 'Pierścienie osadcze na wałki — rowki, 3…100 mm',
    en: 'Retaining rings for shafts — grooves, 3…100 mm',
  },
  'DIN 509': {
    ru: 'Канавки для выхода шлифовального круга, формы E и F',
    pl: 'Podcięcia obróbkowe, formy E i F',
    en: 'Undercuts, forms E and F',
  },
  'DIN 6885': {
    ru: 'Шпонки призматические и пазы, высокая форма',
    pl: 'Wpusty pryzmatyczne i rowki, forma wysoka',
    en: 'Parallel keys and keyways, high form',
  },
  'EN 10080': {
    ru: 'Арматура периодического профиля Ø6…50 — площадь сечения и масса метра',
    pl: 'Pręty żebrowane Ø6…50 — pole przekroju i masa metra',
    en: 'Ribbed reinforcing bars Ø6…50 — area and mass per metre',
  },
  'EN 10080 ribs': {
    ru: 'Геометрия рёбер периодического профиля и наименьшая площадь смятия fR',
    pl: 'Geometria żeber prętów i najmniejsze względne pole żeber fR',
    en: 'Rib geometry of ribbed bars and the least relative rib area fR',
  },
  'EN 1992-1-1 C.1': {
    ru: 'Классы арматурной стали B500A, B500B, B500C (Еврокод 2, приложение C)',
    pl: 'Klasy stali zbrojeniowej B500A, B500B, B500C (Eurokod 2, załącznik C)',
    en: 'Classes of reinforcing steel B500A, B500B, B500C (Eurocode 2, Annex C)',
  },
  'EN 1992-1-1 8.1N': {
    ru: 'Наименьший диаметр оправки при гибке стержней (таблица 8.1N)',
    pl: 'Najmniejsza średnica trzpienia przy gięciu prętów (tablica 8.1N)',
    en: 'Minimum mandrel diameter for bent bars (Table 8.1N)',
  },
  'EN 1992-1-1 8.5': {
    ru: 'Анкеровка хомутов — прямой конец после загиба (рисунок 8.5)',
    pl: 'Zakotwienie strzemion — prosty koniec za odgięciem (rysunek 8.5)',
    en: 'Anchorage of links — the straight end after the bend (Figure 8.5)',
  },
  'ISO 4014': {
    ru: 'Болты с шестигранной головкой и стержнем, классы точности A и B',
    pl: 'Śruby z łbem sześciokątnym z trzpieniem, klasy dokładności A i B',
    en: 'Hexagon head bolts with a shank, product grades A and B',
  },
  'ISO 7380-1': {
    ru: 'Винты с полукруглой головкой и шестигранным углублением',
    pl: 'Śruby z łbem półkulistym i gniazdem sześciokątnym',
    en: 'Hexagon socket button head screws',
  },
  'ISO 4026': {
    ru: 'Установочные винты с шестигранным углублением и плоским концом',
    pl: 'Wkręty dociskowe z gniazdem sześciokątnym i końcem płaskim',
    en: 'Hexagon socket set screws with flat point',
  },
  'ISO 4027': {
    ru: 'Установочные винты с шестигранным углублением и коническим концом',
    pl: 'Wkręty dociskowe z gniazdem sześciokątnym i końcem stożkowym',
    en: 'Hexagon socket set screws with cone point',
  },
  'ISO 4028': {
    ru: 'Установочные винты с шестигранным углублением и цапфой',
    pl: 'Wkręty dociskowe z gniazdem sześciokątnym i czopem',
    en: 'Hexagon socket set screws with dog point',
  },
  'ISO 4029': {
    ru: 'Установочные винты с шестигранным углублением и засверлённым концом',
    pl: 'Wkręty dociskowe z gniazdem sześciokątnym i końcem wklęsłym',
    en: 'Hexagon socket set screws with cup point',
  },
  'ISO 2338': {
    ru: 'Штифты цилиндрические из незакалённой и нержавеющей стали',
    pl: 'Kołki walcowe ze stali niehartowanej i nierdzewnej',
    en: 'Parallel pins of unhardened and stainless steel',
  },
  'DIN 471 ring': {
    ru: 'Кольца стопорные для валов — размеры кольца',
    pl: 'Pierścienie osadcze sprężynujące na wałki — wymiary pierścienia',
    en: 'Retaining rings for shafts — the ring itself',
  },
  'DIN 472': {
    ru: 'Кольца стопорные для отверстий и их канавки',
    pl: 'Pierścienie osadcze sprężynujące do otworów i ich rowki',
    en: 'Retaining rings for bores and their grooves',
  },
  'EN 10210-2': {
    ru: 'Трубы профильные горячедеформированные — квадратные и прямоугольные',
    pl: 'Kształtowniki zamknięte wykończone na gorąco — kwadratowe i prostokątne',
    en: 'Hot finished square and rectangular hollow sections',
  },
  'EN 10365 IPE': {
    ru: 'Двутавры IPE с параллельными гранями полок',
    pl: 'Dwuteowniki IPE o równoległych półkach',
    en: 'IPE beams with parallel flanges',
  },
  'EN 10365 HEA': {
    ru: 'Широкополочные двутавры HE A, лёгкий ряд',
    pl: 'Dwuteowniki szerokostopowe HE A, szereg lekki',
    en: 'HE A wide flange beams, light series',
  },
  'EN 10365 HEB': {
    ru: 'Широкополочные двутавры HE B',
    pl: 'Dwuteowniki szerokostopowe HE B',
    en: 'HE B wide flange beams',
  },
  'DIN 1026-2': {
    ru: 'Швеллеры UPE с параллельными гранями полок',
    pl: 'Ceowniki UPE o równoległych półkach',
    en: 'UPE channels with parallel flanges',
  },
  'EN 10056-1': {
    ru: 'Уголки стальные равнополочные',
    pl: 'Kątowniki stalowe równoramienne',
    en: 'Equal leg steel angles',
  },
  'EN 10131': {
    ru: 'Лист холоднокатаный — допуски толщины',
    pl: 'Blachy walcowane na zimno — tolerancje grubości',
    en: 'Cold rolled sheet — thickness tolerances',
  },
  'EN 10143': {
    ru: 'Лист с покрытием горячим способом (оцинкованный) — допуски толщины',
    pl: 'Blachy powlekane ogniowo (ocynkowane) — tolerancje grubości',
    en: 'Hot-dip coated (galvanised) sheet — thickness tolerances',
  },
  'EN 10051': {
    ru: 'Лист горячекатаный — допуски толщины',
    pl: 'Blachy walcowane na gorąco — tolerancje grubości',
    en: 'Hot rolled sheet — thickness tolerances',
  },
};

export function standardTitle(s: StandardTable, locale: Locale): string {
  return standardTitles[s.id]?.[locale] ?? s.title;
}

/** The line under a table's title in the page's language; a table without one shows the program's own (English). */
const standardIntros: Record<string, L10n> = {
  'DIN 509': {
    ru: 'Канавки для выхода шлифовального круга форм E и F на валах и в отверстиях: радиус r, глубина t1 и ширина f; у формы F ещё ширина g и глубина t2 в торец заплечика. Для каждого размера — диаметры валов при обычных нагрузках и при повышенных знакопеременных нагрузках.',
    pl: 'Podcięcia obróbkowe form E i F na wałach i w otworach: promień r, głębokość t1 i szerokość f; w formie F także szerokość g i głębokość t2 w powierzchni czołowej odsadzenia. Dla każdego wymiaru — średnice wałów przy zwykłych obciążeniach i przy podwyższonych obciążeniach zmiennych.',
    en: 'Relief grooves (undercuts) of forms E and F on shafts and in holes: radius r, depth t1 and width f; form F also has the width g and the depth t2 into the shoulder face. For each size — the shaft diameters under normal loads and under higher alternating loads.',
  },
  'EN 10131': {
    ru: 'Допуск толщины ± (мм) по группе предела текучести, толщине и ширине листа; обычный класс и особый класс S. Марка находит свою группу по числу в имени: DC01…DC07 — первая, HC300LA — вторая.',
    pl: 'Tolerancja grubości ± (mm) według grupy granicy plastyczności, grubości i szerokości blachy; klasa zwykła i klasa specjalna S. Gatunek trafia do grupy według liczby w nazwie: DC01…DC07 — pierwsza, HC300LA — druga.',
    en: 'Thickness tolerance ± (mm) by yield strength group, thickness and sheet width; normal and special class S. A grade finds its group by the number in its name: DC01…DC07 — the first, HC300LA — the second.',
  },
  'EN 10143': {
    ru: 'Допуск толщины ± (мм) листа с покрытием горячим способом (оцинкованного) по группе предела текучести, толщине и ширине листа; обычный класс и особый класс S. DX51D и S550GD стоят во второй группе по имени. «—» — источники расходятся или число есть только в одном, здесь его нет.',
    pl: 'Tolerancja grubości ± (mm) blach powlekanych ogniowo (ocynkowanych) według grupy granicy plastyczności, grubości i szerokości; klasa zwykła i klasa specjalna S. DX51D i S550GD stoją w drugiej grupie z nazwy. «—» — źródła się różnią albo liczbę podaje tylko jedno, więc jej tu nie ma.',
    en: 'Thickness tolerance ± (mm) of hot-dip coated (galvanised) sheet by yield strength group, thickness and width; normal and special class S. DX51D and S550GD stand in the second group by name. «—» — the sources differ or only one gives the number, so it is not here.',
  },
  'EN 10051': {
    ru: 'Допуск толщины ± (мм) горячекатаного листа по категории A…D (по пределу текучести) и для марок DD11…DD14 по EN 10111; толщина до 12,5 мм, ширина до 1800 мм — то, в чём два источника совпали.',
    pl: 'Tolerancja grubości ± (mm) blach walcowanych na gorąco według kategorii A…D (granica plastyczności) i dla gatunków DD11…DD14 wg EN 10111; grubość do 12,5 mm, szerokość do 1800 mm — tam, gdzie dwa źródła się zgadzają.',
    en: 'Thickness tolerance ± (mm) of hot rolled sheet by category A…D (yield strength) and for the grades DD11…DD14 of EN 10111; up to 12.5 mm thick and 1800 mm wide — where two sources agree.',
  },
};

export function standardIntro(s: StandardTable, locale: Locale): string {
  return standardIntros[s.id]?.[locale] ?? s.title;
}

/** What stands behind a table's numbers, said on its page (checked against the publishers' pages on the date given). */
const standardNotes: Record<string, Record<Locale, string[]>> = {
  'DIN 509': {
    ru: [
      'Формы и размеры канавок задаёт ISO 18388:2016 (принят без изменений как EN ISO 18388:2019, в Германии — DIN EN ISO 18388:2020-01); допусков в нём нет. DIN 509:2022-12 дополняет его предельными отклонениями и рекомендациями по шероховатости поверхности — этих значений здесь нет.',
      'Размеры g и t2 относятся только к форме F. В таблице стандарта g стоит в скобках: он следует из r, t1, t2 и наклона стенки 8°. По построению Monge для 0,6 × 0,3 получается 2,07 при табличных 2,1 — на чертеже этот размер справочный.',
      'Числа сверены с таблицей 1 и рисунками 1 и 2 ISO 18388:2016 5 декабря 2026 года: все 12 размеров обеих форм совпадают.',
    ],
    pl: [
      'Formy i wymiary podcięć określa ISO 18388:2016 (przyjęta bez zmian jako EN ISO 18388:2019, w Niemczech — DIN EN ISO 18388:2020-01); tolerancji w niej nie ma. DIN 509:2022-12 uzupełnia ją o odchyłki graniczne i zalecenia dotyczące chropowatości powierzchni — tych wartości tu nie podajemy.',
      'Wymiary g i t2 dotyczą tylko formy F. W tablicy normy g stoi w nawiasie: wynika z r, t1, t2 i pochylenia ścianki 8°. Z konstrukcji Monge dla 0,6 × 0,3 wychodzi 2,07 przy tablicowym 2,1 — na rysunku jest to wymiar pomocniczy.',
      'Liczby porównano z tablicą 1 oraz rysunkami 1 i 2 normy ISO 18388:2016 dnia 5 grudnia 2026 r.: wszystkie 12 wymiarów obu form się zgadza.',
    ],
    en: [
      'The forms and dimensions of the grooves are specified by ISO 18388:2016 (adopted unchanged as EN ISO 18388:2019; in Germany DIN EN ISO 18388:2020-01); it gives no tolerances. DIN 509:2022-12 supplements it with limit deviations and surface texture recommendations — those values are not given here.',
      'The dimensions g and t2 belong to form F only. In the standard’s table g stands in brackets: it follows from r, t1, t2 and the 8° flank. Monge’s construction gives 2.07 for 0.6 × 0.3 against the table’s 2.1 — on the drawing it is an auxiliary dimension.',
      'The numbers were compared with Table 1 and Figures 1 and 2 of ISO 18388:2016 on 5 December 2026: all 12 sizes of both forms agree.',
    ],
  },
};

export function standardNotesOf(s: StandardTable, locale: Locale): string[] {
  return standardNotes[s.id]?.[locale] ?? [];
}

/** A table given form by form: DIN 509 — the same sizes for E and F, but g and t2 are form F's alone. */
export type FormGroup = { form: string; title: string; rows: Record<string, Cell>[] };
const formTitles: Record<string, Record<string, L10n>> = {
  'DIN 509': {
    E: {
      ru: 'Форма E — для цилиндрической поверхности под дальнейшую обработку',
      pl: 'Forma E — dla powierzchni walcowej przeznaczonej do dalszej obróbki',
      en: 'Form E — for a cylindrical surface to be machined further',
    },
    F: {
      ru: 'Форма F — для цилиндрической поверхности и торца под дальнейшую обработку',
      pl: 'Forma F — dla powierzchni walcowej i czołowej przeznaczonych do dalszej obróbki',
      en: 'Form F — for a cylindrical surface and a shoulder face to be machined further',
    },
  },
};
/** Columns that only one of the forms has. */
const formOnly: Record<string, Record<string, string[]>> = { 'DIN 509': { F: ['g', 't2'] } };

export function formGroups(s: StandardTable, locale: Locale): FormGroup[] | null {
  const titles = formTitles[s.id];
  if (!titles) return null;
  return Object.keys(titles).map((form) => {
    const foreign = Object.entries(formOnly[s.id] ?? {}).filter(([f]) => f !== form).flatMap(([, cols]) => cols);
    return {
      form,
      title: titles[form][locale],
      rows: s.rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, foreign.includes(k) ? null : v]))),
    };
  });
}

/** Drawings Monge made by a table (the sheet's SVG to look at, its PDF to download), one set per language. */
export type StandardDrawing = { form: string; size: string; svg: string; pdf: string; width: number; height: number };
const drawings: Record<string, { dir: string; sheets: { form: string; size: string; file: string }[] }> = {
  'DIN 509': {
    dir: '/drawings/din-509',
    sheets: [
      { form: 'E', size: '0.6x0.3', file: 'relief-groove-e-0.6x0.3' },
      { form: 'F', size: '0.6x0.3', file: 'relief-groove-f-0.6x0.3' },
    ],
  },
};

export function standardDrawings(s: StandardTable, locale: Locale): StandardDrawing[] {
  const d = drawings[s.id];
  if (!d) return [];
  // (A3 landscape, 420 × 297 mm)
  return d.sheets.map((x) => ({ form: x.form, size: x.size, svg: `${d.dir}/${x.file}-${locale}.svg`, pdf: `${d.dir}/${x.file}-${locale}.pdf`, width: 420, height: 297 }));
}

/** Units of the values: millimetres unless a table or a column says otherwise. */
const tableUnit: Record<string, string> = { 'ISO 286': 'µm', 'ISO 492': 'µm' };
const columnUnit: Record<string, Record<string, string>> = {
  'EN 10080': { d: 'mm', area: 'mm²', mass: 'kg/m' },
  'EN 1992-1-1 C.1': { fyk: 'MPa', euk: '%', euk_below_8: '%' },
  'DIN 981': { mass_g: 'g' },
  'ISO 286': { d_to: 'mm' },
  'ISO 492': { over: 'mm', to: 'mm' },
  'EN 10210-2': { m: 'kg/m' },
  'EN 10365 IPE': { m: 'kg/m' },
  'EN 10365 HEA': { m: 'kg/m' },
  'EN 10365 HEB': { m: 'kg/m' },
  'DIN 1026-2': { m: 'kg/m' },
  'EN 10056-1': { m: 'kg/m' },
};
const unitless = new Set(['size', 'name', 'metric', 'grade', 'class', 'ring', 'what', 'unit', 'bars', 'mandrel', 'bend', 'end', 'preferred', 'fabric_only', 'source', 'second', 'choice', 'series', 'l_from', 'tabs', 'k_min', 'k_max', 'k_min_below_8', 'lengths', 'short_lengths', 'group', 't_over', 't_to']);

export function unitOf(s: StandardTable, column: string): string {
  if (columnUnit[s.id]?.[column]) return columnUnit[s.id][column];
  if (unitless.has(column) || s.id === 'EN 10080 ribs') return '';
  return tableUnit[s.id] ?? 'mm';
}

/** Column heads as written in the standards: e_min_a → e min (A), dw_min_b → dw min (B). */
export function columnLabel(column: string): string {
  const named: Record<string, string> = {
    size: '', name: '', metric: 'M', tap_drill: 'Ø', d_to: '≤ d', d_from: '> d', mass_g: 'm', fabric_only: 'mesh', l_from: 'l', mass: 'm/l', area: 'As',
    // (sheet: the thickness band and the tolerance ± by the sheet's width, S — the special class)
    group: '', t_over: 't >, mm', t_to: 't ≤, mm', w1200: 'w ≤ 1200', w1500: '1200 < w ≤ 1500', wide: 'w > 1500', w1800: '1500 < w ≤ 1800',
    s_w1200: 'S: w ≤ 1200', s_w1500: 'S: 1200 < w ≤ 1500', s_wide: 'S: w > 1500', short_lengths: 'l (short)',
    // (ISO 4014: the thread's length b by the bolt's length)
    b_125: 'b (l ≤ 125)', b_200: 'b (125 < l ≤ 200)', b_long: 'b (l > 200)', dl: 'dL',
  };
  if (column in named) return named[column];
  return column
    .replace(/_min_(a|b)$/, (_, g: string) => ` min (${g.toUpperCase()})`)
    .replace(/_below_8$/, ' (< 8)')
    .replace(/_min$/, ' min')
    .replace(/_max$/, ' max')
    .replace(/_tol$/, ' ±')
    .replace(/_/g, ' ');
}

/** Columns whose pair of numbers is a range of diameters (DIN 509: the shafts an undercut is for). */
const rangeColumns = new Set(['normal', 'fatigue']);

export function formatCell(locale: Locale, v: Cell, column = ''): string {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'boolean') return v ? '✓' : '—';
  if (typeof v === 'number') return new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(v);
  if (Array.isArray(v)) {
    if (rangeColumns.has(column) && v.length === 2 && v.every((x) => typeof x === 'number')) return `${formatCell(locale, v[0])}…${formatCell(locale, v[1])}`;
    // (a range with no upper end: over 80)
    if (rangeColumns.has(column) && v.length === 2 && typeof v[0] === 'number' && v[1] === null) return `> ${formatCell(locale, v[0])}`;
    return v.map((x) => formatCell(locale, x as Cell)).join(', ');
  }
  return String(v);
}
