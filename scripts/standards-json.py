# Writes data/standards.json from a dump of the Monge standards registry (every table of geometry_engine::standards).
# Dump: in the Monge repository  `cargo run --release -p geometry_engine --example standards_json -- <dir>/standards.json`
# (the JSON array of every table; see README, «Таблицы стандартов»). Write to a new file and carry over only the tables
# that changed: sources of the others were tidied by hand.
# Usage: python3 scripts/standards-json.py <dir with standards.json> data/standards.json
# Source links are cut to site names: links to copies of standard texts are never published.
import json, re, sys
W, OUT = sys.argv[1], sys.argv[2]
d = json.load(open(f'{W}/standards.json'))
fam = {
 'fasteners': ['ISO 261', 'ISO 261 fine', 'ISO 2306', 'ISO 273', 'ISO 7089', 'ISO 4017', 'ISO 4014', 'ISO 4032', 'ISO 4762', 'ISO 7380-1', 'ISO 4026', 'ISO 4027', 'ISO 4028', 'ISO 4029'],
 'bearings': ['ISO 15', 'DIN 5418', 'ISO 492', 'DIN 981', 'DIN 5406'],
 'shafts': ['ISO 286', 'DIN 471', 'DIN 471 ring', 'DIN 472', 'DIN 509', 'DIN 6885', 'ISO 2338'],
 'reinforcement': ['EN 10080', 'EN 10080 ribs', 'EN 1992-1-1 C.1', 'EN 1992-1-1 8.1N', 'EN 1992-1-1 8.5'],
 'steel': ['EN 10210-2', 'EN 10365 IPE', 'EN 10365 HEA', 'EN 10365 HEB', 'DIN 1026-2', 'EN 10056-1', 'EN 10131', 'EN 10143', 'EN 10051'],
}
# (a section's designation stands in its size — «IPE 200», «UPE 80» — its number again is left out; a ring's d1 too)
ZERO_NONE = {'ISO 4014': ['b_125', 'b_200', 'b_long'], 'ISO 7380-1': ['l_min', 'l_max'], 'EN 10051': ['t_over']}
DROP = {**{t: ['n'] for t in ('EN 10365 IPE', 'EN 10365 HEA', 'EN 10365 HEB', 'DIN 1026-2')}, 'DIN 471 ring': ['d1'], 'DIN 472': ['d1']}
used = {
 'washer-iso-7089': ['ISO 7089'], 'nut-iso-4032': ['ISO 4032', 'ISO 261'], 'bolt-iso-4017': ['ISO 4017', 'ISO 261'],
 'screw-iso-4762': ['ISO 4762', 'ISO 261'], 'bolt-joint-iso-4017': ['ISO 4017', 'ISO 7089', 'ISO 4032', 'ISO 273', 'ISO 261'],
 'bearing-iso-15': ['ISO 15', 'DIN 5418', 'ISO 492'], 'lock-nut-din-981': ['DIN 981', 'DIN 5406', 'ISO 261 fine'], 'tab-washer-din-5406': ['DIN 5406', 'DIN 981'], 'key-din-6885': ['DIN 6885'],
 'shaft': ['ISO 286', 'DIN 471', 'DIN 509', 'DIN 6885', 'ISO 261', 'ISO 261 fine'],
 'rebar-en-10080': ['EN 10080', 'EN 10080 ribs', 'EN 1992-1-1 C.1', 'EN 1992-1-1 8.1N', 'EN 1992-1-1 8.5'],
 'bolt-iso-4014': ['ISO 4014', 'ISO 4017', 'ISO 261'],
 'screw-iso-7380-1': ['ISO 7380-1', 'ISO 261'],
 'set-screw-iso-4026': ['ISO 4026', 'ISO 261'],
 'set-screw-iso-4027': ['ISO 4027', 'ISO 261'],
 'set-screw-iso-4028': ['ISO 4028', 'ISO 261'],
 'set-screw-iso-4029': ['ISO 4029', 'ISO 261'],
 'pin-iso-2338': ['ISO 2338'],
 'retaining-ring-din-471': ['DIN 471 ring', 'DIN 471'],
 'retaining-ring-din-472': ['DIN 472'],
 'hollow-section-en-10210-2': ['EN 10210-2'],
 'beam-ipe-en-10365': ['EN 10365 IPE'],
 'beam-hea-en-10365': ['EN 10365 HEA'],
 'beam-heb-en-10365': ['EN 10365 HEB'],
 'channel-upe-din-1026-2': ['DIN 1026-2'],
 'angle-en-10056-1': ['EN 10056-1'],
}
def slug(i): return re.sub(r'[^a-z0-9]+', '-', i.lower()).strip('-')
BAD = ('phd.eng.br', 'regbar.com', 'fpg-co.com', 'energiazero.org', 'law.resource.org', 'eclass.upatras.gr', 'cloudfront.net', 'mercateo.com', 'exvalos.cz', 'baa.vn', 'bdsbearing.com', 'nbk1560.com')
def clean(s):
    urls = re.findall(r'https?://[^\s)]+', s)
    t = re.sub(r'https?://[^\s)]+', '', s)
    t = re.sub(r'\(?[a-z0-9.-]+\.(com|pl|de|net|org|br) copy\)?', '', t)
    t = t.replace('a copy of ', '').replace('distributor copies, e.g. ', '').replace('(same PDF as DIN 981)', '(the same catalogue as DIN 981)')
    t = re.sub(r'\(\s*\)', '', t).replace('(and ISO_286_2*.html)', '').replace('(and _hole.pdf)', '')
    t = re.sub(r'\s*(·\s*)+$', '', t); t = re.sub(r'\s*·\s*·\s*', ' · ', t)
    t = re.sub(r'\s*[:,]\s*$', '', t.strip()).strip(); t = re.sub(r'\s{2,}', ' ', t)
    t = re.sub(r',?\s*as computed by$', '', t)
    doms = []
    for u in urls:
        x = re.sub(r'^www\.', '', u.split('/')[2])
        if not any(x.endswith(b) for b in BAD) and x not in doms: doms.append(x)
    dom = ', '.join(doms)
    if not t: return dom
    if not dom: return t
    if t.startswith('('): return f'{dom} {t}'
    if t.endswith(':'): return f'{t} {dom}'
    return f'{t} — {dom}'
out = []
for f, ids in fam.items():
    for i in ids:
        t = next(x for x in d if x['id'] == i)
        cols = list(t['columns'])
        if all('size' in r for r in t['rows']) and 'size' not in cols and 'name' not in cols:
            cols = ['size'] + [c for c in cols if c != 'd'] if i not in ('DIN 471',) else ['size'] + [c for c in cols if c != 'd1']
        if i == 'DIN 981' and 'metric' not in cols: cols.insert(1, 'metric'); cols = [c for c in cols if c not in ('d', 'pitch')]
        cols = [c for c in cols if c != 'l_from']
        rows = [{c: r.get(c) for c in cols} for r in t['rows']]
        # (a 0 of the program's table is «none in the standard»: a dash on the site)
        for c in ZERO_NONE.get(i, []):
            for r in rows:
                if r.get(c) == 0: r[c] = None
        if i in DROP:
            cols = [c for c in cols if c not in DROP[i]]
            rows = [{c: r.get(c) for c in cols} for r in rows]
        out.append({'id': i, 'slug': slug(i), 'family': f, 'title': t['title'], 'edition': t['edition'], 'checked': t['checked'],
                    'columns': cols, 'rows': rows, 'sources': [clean(s) for s in t['sources']],
                    'usedBy': [k for k, v in used.items() if i in v]})
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
for s in out:
    print(s['id'], s['columns']); [print('    ', x) for x in s['sources']]
FIX = {
 '(Maryland Metrics)': 'Maryland Metrics',
 'classes: (steel); ISO 4032:2012 and IS 1364-3 tables (stainless) — amesweb.info': 'classes: amesweb.info (steel); ISO 4032:2012 and IS 1364-3 tables (stainless)',
 "the profile (15° to the axis, 8° to the face for F): · Heidenhain CNC PILOT 640, p. 617 — it gives the table's g within 0.05 — cad-markt.de": "the profile (15° to the axis, 8° to the face for F): cad-markt.de · Heidenhain CNC PILOT 640, p. 617 — it gives the table's g within 0.05",
}
# the new tables of 0.15.238…0.15.248: a source quoted in brackets as a whole loses them; lines the cut left garbled said again
FIX_AT = {
 ('EN 10210-2', 0): 'eurocodeapplied.com (tables of hot finished SHS and RHS: h, b, t, the corner radii, mass, area)',
 ('EN 10210-2', 1): 'staticstools.eu (every section’s page: a, b, t, r, A, G; standard EN 10210-2)',
 ('ISO 7380-1', 2): 'boellhoff.com (Böllhoff data sheets — dk, k, s, t to M12; the lengths in stock)',
 ('EN 10131', 2): 'all 216 cells agree in both; U. S. Steel Košice’s cold rolled pages (0.40 … 2.00 mm, w ≤ 1500, all four groups) and HNP’s (Re < 260, every row and width) agree where they print — usske.sk, hnp.se',
 ('EN 10051', 1): 'usske.sk (U. S. Steel Košice / Nippon Steel Slovakia: the EN 10051 columns of its tables for the categories A, B, C (S420MC), D (S460MC) and the drawing steels)',
 ('EN 10051', 2): 'every cell here agrees in both (one page of the second gives 0.25 for B, 2.00 … 2.50 mm, 1500 … 1800 mm, its other page and the first 0.26 — 0.26 here); voestalpine’s thickness tolerance sheet and its December 2024 edition print the same category D column (1500 … 1800 mm) for EN 10051:2010 and EN 10051:2024 — voestalpine.com. Rows over 12.50 mm and widths over 1800 mm stand in one source only and are not here',
}
def whole(x):
    return x[1:-1] if x.startswith('(') and x.endswith(')') and x.count('(') - 1 == x.count(')') - 1 else x
for s in out:
    s['sources'] = [FIX_AT.get((s['id'], k), whole(FIX.get(x, x))) for k, x in enumerate(s['sources'])]
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
