"""Bearings, tab washers MB and parallel keys of the kernel's tables exported WITHOUT a Monge window: the Monge repository's own exporter
(`cargo run --release -p monge_bridge --example library_files`) builds each size the way the program does
(`geometry_engine::bearing_build`, `tab_washer_build`, `key_build`), has the kernel judge every body, writes the exact STEP, reads it back and compares,
and writes STL and GLB from a mesh within 0.005 mm of the surfaces. This script runs it for the sizes named and writes
plan.json + results.json in the shape of plan_library.py / export_full.py, so check_files.py and downloads-json.py
go on as before. No 3MF: the new program does not write it yet — those sizes have three files.

Usage: MONGE_EXPORT=<dir> python3 scripts/monge/export_kernel.py <Monge repository> 604 605 608 … MB0 MB1 … 8x7x40 …
       (or whole families of 0.15.238–246: bolt-iso-4014 screw-iso-7380-1 set-screw-iso-4026 … 4029 pin-iso-2338
        retaining-ring-din-471 / 472 hollow-section-en-10210-2 beam-ipe-en-10365 beam-hea-… beam-heb-… channel-upe-din-1026-2
        angle-en-10056-1; one page: bolt-iso-4014/m10-x-50)
Then:  MONGE_EXPORT=<dir> python3 scripts/monge/check_files.py
       python3 scripts/monge/render_sizes.py <dir> bearing-iso-15            (a picture of every size; tab-washer-din-5406, key-din-6885)
       MONGE_MERGE=1 python3 scripts/downloads-json.py <dir> data/downloads.json <version> <date> <standards dump>"""
import json, os, subprocess, sys
OUT = os.environ.get('MONGE_EXPORT', '/tmp/monge-export')
REPO, names = sys.argv[1], sys.argv[2:]
SLUG, MB, KEY = 'bearing-iso-15', 'tab-washer-din-5406', 'key-din-6885'
def L(ru, pl, en): return {'ru': ru, 'pl': pl, 'en': en}
# the same options and labels as plan_library.py
BEAR = [('2z', L('2Z, защитные шайбы', '2Z, blaszki ochronne', '2Z, shields'), {'seals': '2Z'}),
        ('2rs', L('2RS, уплотнения', '2RS, uszczelnienia', '2RS, seals'), {'seals': '2RS'}),
        ('open', L('открытый', 'otwarte', 'open'), {'seals': 'open'}),
        ('open-balls', L('открытый, кольца и шарики', 'otwarte, pierścienie i kulki', 'open, rings and balls'), {'seals': 'open', 'detail': 'balls'})]
# a tab washer has one geometry (the outer tabs bent 25°, as the makers draw them) — the id the single-option families use
WASHER = [('std', L('', '', ''), {})]
# a key: form A (round ends) and form B (square ends), the chamfer the smallest of the table's range
KEYS = [('a', L('форма A, скруглённые концы', 'forma A, zaokrąglone końce', 'form A, round ends'), {'form': 'A'}),
        ('b', L('форма B, прямые концы', 'forma B, proste końce', 'form B, square ends'), {'form': 'B'})]
OPTIONS = {SLUG: BEAR, MB: WASHER, KEY: KEYS}
# the families the exporter names whole (`bolt-iso-4014`, or one page `bolt-iso-4014/m10-x-50`): it says each page's
# label, group, row and standard itself (`meta`), so their plan is made from its lines
THREADS = [('cosmetic', L('условная резьба', 'gwint umowny', 'cosmetic thread'), {'threads': 'cosmetic'}),
           ('exact', L('настоящая резьба', 'gwint rzeczywisty', 'real thread'), {'threads': 'exact'})]
RINGS = [('free', L('свободное, как поставляют', 'swobodny, jak dostarczany', 'free, as supplied'), {'state': 'free'}),
         ('seated', L('в канавке', 'w rowku', 'seated in the groove'), {'state': 'seated'})]
ONE = [('std', L('', '', ''), {})]
FAMILIES = {'bolt-iso-4014': THREADS, 'screw-iso-7380-1': THREADS, 'set-screw-iso-4026': THREADS, 'set-screw-iso-4027': THREADS,
            'set-screw-iso-4028': THREADS, 'set-screw-iso-4029': THREADS, 'pin-iso-2338': ONE, 'retaining-ring-din-471': RINGS,
            'retaining-ring-din-472': RINGS, 'hollow-section-en-10210-2': ONE, 'beam-ipe-en-10365': ONE, 'beam-hea-en-10365': ONE,
            'beam-heb-en-10365': ONE, 'channel-upe-din-1026-2': ONE, 'angle-en-10056-1': ONE}
OPTIONS.update(FAMILIES)
def key_parts(n):
    p = n.lower().split('x')
    return (p[0], p[1], float(p[2])) if len(p) == 3 else None
os.makedirs(OUT, exist_ok=True)
env = dict(os.environ, DEVELOPER_DIR=os.environ.get('DEVELOPER_DIR', '/Library/Developer/CommandLineTools'))
run = subprocess.run(['cargo', 'run', '--release', '-q', '-p', 'monge_bridge', '--example', 'library_files', '--', OUT, *names],
                     cwd=REPO, env=env, capture_output=True, text=True)
if run.returncode != 0:
    sys.exit(f'the exporter failed:\n{run.stderr[-2000:]}')
plan = {}
results = {}
for n in names:
    if n.split('/')[0] in FAMILIES:
        continue
    if key_parts(n):
        b, h, l = key_parts(n); size = f'{b}x{h}'; ln = f'{l:g}'
        plan.setdefault(KEY, []).append({'id': n.lower(), 'group': f'{b} × {h}', 'label': f'{b} × {h} × {ln}', 'params': {'size': size, 'length': l},
                                         'options': [{'id': o[0], 'label': o[1], 'params': {'size': size, 'length': l, **o[2]}} for o in KEYS], 'row': size, 'std': 'DIN 6885'})
        continue
    if n.upper().startswith('MB'):
        n = n.upper(); km = 'KM' + n[2:]
        plan.setdefault(MB, []).append({'id': n.lower(), 'group': n, 'label': L(f'{n} (под {km})', f'{n} (do {km})', f'{n} (for {km})'), 'params': {'size': n},
                                        'options': [{'id': o[0], 'label': o[1], 'params': {'size': n, **o[2]}} for o in WASHER], 'row': n, 'std': 'DIN 5406'})
        continue
    s = n[:2]
    plan.setdefault(SLUG, []).append({'id': n, 'group': L(f'серия {s}', f'seria {s}', f'series {s}'), 'label': n, 'params': {'name': n},
                       'options': [{'id': o[0], 'label': o[1], 'params': {'name': n, **o[2]}} for o in BEAR], 'row': n, 'std': 'ISO 15'})
for line in run.stdout.splitlines():
    if not line.startswith('{'):
        continue
    r = json.loads(line)
    key = f"{r['slug']}/{r['page']}/{r['opt']}"
    opt = next(o for o in OPTIONS[r['slug']] if o[0] == r['opt'])
    m = r.get('meta')
    if m and not any(p['id'] == r['page'] for p in plan.get(r['slug'], [])):
        plan.setdefault(r['slug'], []).append({'id': r['page'], 'group': m['group'], 'label': m['label'], 'params': m['params'],
                                               'options': [{'id': o[0], 'label': o[1], 'params': {**m['params'], **o[2]}} for o in FAMILIES[r['slug']]],
                                               'row': m['row'], 'std': m['std']})
    if 'error' in r:
        print('REFUSED', key, r['error'], flush=True)
        results[key] = {'slug': r['slug'], 'page': r['page'], 'opt': r['opt'], 'params': {**m['params'], **opt[2]}, 'ok': False, 'error': r['error']}
        continue
    base = f"{OUT}/{key}/{r['slug']}-{r['page']}-{r['opt']}"
    files = {e: os.path.getsize(f'{base}.{e}') for e in ('step', 'stl', 'glb') if os.path.exists(f'{base}.{e}')}
    if m:
        who = m['params']
    elif r['slug'] == KEY:
        b, h, l = key_parts(r['page']); who = {'size': f'{b}x{h}', 'length': l}
    else:
        who = {'size': r['page'].upper()} if r['slug'] == MB else {'name': r['page']}
    rec = {'slug': r['slug'], 'page': r['page'], 'opt': r['opt'], 'params': {**who, **opt[2]}, 'secs': r['secs'], 'bodies': r['bodies'],
           'files': files, 'kernel_ok': r['kernel_ok'], 'fev': r['fev'], 'volume_cm3': r['volume_cm3'],
           'roundtrip_volume_cm3': r['roundtrip_volume_cm3'], 'roundtrip_ok': r['roundtrip_ok']}
    if r.get('faults'): rec['faults'] = r['faults']
    if r.get('roundtrip_why'): rec['roundtrip_why'] = r['roundtrip_why']
    rec['ok'] = rec['kernel_ok'] and rec['roundtrip_ok'] and len(files) == 3
    if not rec['ok']: print('BAD', key, rec.get('faults'), rec.get('roundtrip_why'), flush=True)
    results[key] = rec
json.dump(plan, open(f'{OUT}/plan.json', 'w'), ensure_ascii=False, indent=1)
json.dump(results, open(f'{OUT}/results.json', 'w'), ensure_ascii=False)
ok = sum(1 for v in results.values() if v['ok'])
print(f'{sum(len(v) for v in plan.values())} sizes, {ok} of {len(results)} geometries fine: the kernel\'s verdict of every body and the STEP read back')
