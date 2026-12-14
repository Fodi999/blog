"""Real queries against the Monge Catalog API (local or production): each has what must come first, or not_found.
Usage: python3 scripts/test/catalog_queries.py https://dima-fomin.pl"""
import json, sys, urllib.parse, urllib.request
BASE = sys.argv[1].rstrip('/')
UA = {'User-Agent': 'monge-catalog-test/1.0'}
def get(path):
    with urllib.request.urlopen(urllib.request.Request(BASE + path, headers=UA), timeout=60) as r:
        return r.status, json.loads(r.read())
# (query or path, expected match, the first result's id — or a predicate on it)
CASES = [
    ('ISO 4017 M12x60 STEP', 'exact', 'bolt-iso-4017--m12-x-60--exact'),
    ('болт ISO 4017 M12 × 60 настоящая резьба', 'exact', 'bolt-iso-4017--m12-x-60--exact'),
    ('hex bolt M12-60 cosmetic thread', 'exact', 'bolt-iso-4017--m12-x-60--cosmetic'),
    ('śruba ISO4017 M12x60 gwint rzeczywisty', 'exact', 'bolt-iso-4017--m12-x-60--exact'),
    ('ISO 4017 M12x60 print STL', 'exact', 'bolt-iso-4017--m12-x-60--print'),
    ('печатный болт M10 STL', 'exact', lambda r: r['id'].startswith('bolt-iso-4017--m10-x-') and r['id'].endswith('--print')),
    ('гайка ISO 4032 M10', 'exact', 'nut-iso-4032--m10--exact'),
    ('nakrętka M10', 'exact', 'nut-iso-4032--m10--exact'),
    ('nut M24 3MF', 'exact', 'nut-iso-4032--m24--exact'),
    ('подшипник 6204 2RS', 'exact', 'bearing-iso-15--6204--2rs'),
    ('bearing 6204-2RS GLB', 'exact', 'bearing-iso-15--6204--2rs'),
    ('łożysko 6205 z kulkami', 'exact', 'bearing-iso-15--6205--open-balls'),
    ('6204', 'exact', 'bearing-iso-15--6204--2z'),
    ('винт ISO 4762 M8x30', 'exact', 'screw-iso-4762--m8-x-30--exact'),
    ('socket head cap screw M8 × 30', 'exact', 'screw-iso-4762--m8-x-30--exact'),
    ('śruba z łbem walcowym M8-30', 'exact', 'screw-iso-4762--m8-x-30--exact'),
    ('арматура 16', 'exact', lambda r: r['id'].startswith('rebar-en-10080--d16-')),
    ('rebar Ø16 300', 'exact', 'rebar-en-10080--d16-ribbed-300--std'),
    ('pręt zbrojeniowy 12 6000', 'exact', 'rebar-en-10080--d12-straight-6000--std'),
    ('шайба M12', 'exact', 'washer-iso-7089--m12--std'),
    ('washer ISO 7089 M16', 'exact', 'washer-iso-7089--m16--std'),
    ('KM4', 'exact', 'lock-nut-din-981--km4--exact'),
    ('lock nut KM6 real thread', 'not_found', lambda r: r['id'] == 'lock-nut-din-981--km6--cosmetic' and r.get('differs')),
    ('MB4', 'exact', 'tab-washer-din-5406--mb4--std'),
    ('стопорная шайба для KM4', 'exact', 'tab-washer-din-5406--mb4--std'),
    ('podkładka zabezpieczająca MB10 STEP', 'exact', 'tab-washer-din-5406--mb10--std'),
    ('tab washer MB4 3MF', 'not_found', lambda r: r['id'] == 'tab-washer-din-5406--mb4--std' and r.get('differs')),
    ('/api/v1/models?size=MB7&standard=DIN%205406', 'exact', 'tab-washer-din-5406--mb7--std'),
    ('шпонка 8x7x40', 'exact', 'key-din-6885--8x7x40--a'),
    ('Passfeder DIN 6885 B 12x8x50', 'exact', 'key-din-6885--12x8x50--b'),
    ('wpust pryzmatyczny 10x8x36 STEP', 'exact', 'key-din-6885--10x8x36--a'),
    ('шпонка на вал 25', 'exact', 'key-din-6885--8x7x18--a'),
    ('parallel key 8x7x41', 'not_found', lambda r: r['id'] == 'key-din-6885--8x7x40--a' and r.get('differs')),
    ('/api/v1/models?size=8x7x40&standard=DIN%206885', 'exact', 'key-din-6885--8x7x40--a'),
    ('ISO 4017 M12x61', 'not_found', lambda r: r['id'] == 'bolt-iso-4017--m12-x-60--exact' and r.get('differs')),
    ('ISO 4017 M13x60', 'not_found', lambda r: r['id'] in ('bolt-iso-4017--m12-x-60--exact', 'bolt-iso-4017--m14-x-60--exact') and r.get('differs')),
    ('bolt M2x10 print', 'not_found', lambda r: '--m2-x-10--' in r['id'] and 'print' not in r['id'] and r.get('differs')),
    ('подшипник 6999', 'not_found', None),
    ('bolted joint M12 x 25', 'exact', 'bolt-joint-iso-4017--m12-x-25--exact'),
    ('shaft', 'exact', lambda r: r['id'].startswith('shaft--')),
    ('/api/v1/models?standard=ISO%204017&size=M12&length=60&thread=exact&format=step', 'exact', 'bolt-iso-4017--m12-x-60--exact'),
    ('/api/v1/models?size=6204&category=bearing-iso-15', 'exact', 'bearing-iso-15--6204--2z'),
    ('/api/v1/models?q=M12x60&thread=print&format=step', 'not_found', lambda r: r.get('differs')),
    ('DIN 933 M12x60', 'exact', 'bolt-iso-4017--m12-x-60--exact'),
    # the families of 0.15.238–246 (exported from the kernel's tables 2026-12-14)
    ('болт M12x100 с неполной резьбой', 'exact', 'bolt-iso-4014--m12-x-100--exact'),
    ('partially threaded hex bolt M12x100 cosmetic', 'exact', 'bolt-iso-4014--m12-x-100--cosmetic'),
    ('śruba DIN 931 M16x120 STEP', 'exact', 'bolt-iso-4014--m16-x-120--exact'),
    ('button head screw M8x20', 'exact', 'screw-iso-7380-1--m8-x-20--exact'),
    ('ISO 7380-1 M16x30', 'not_found', None),
    ('установочный винт M6x10 с плоским концом', 'exact', 'set-screw-iso-4026--m6-x-10--exact'),
    ('set screw cone point M5x8', 'exact', 'set-screw-iso-4027--m5-x-8--exact'),
    ('DIN 916 M6x8', 'exact', 'set-screw-iso-4029--m6-x-8--exact'),
    ('штифт 6x30', 'exact', 'pin-iso-2338--d6-x-30--std'),
    ('dowel pin 8 m6 x 40', 'exact', 'pin-iso-2338--d8-x-40--std'),
    ('стопорное кольцо для вала 20', 'exact', 'retaining-ring-din-471--d20--free'),
    ('circlip DIN 472 40 seated', 'exact', 'retaining-ring-din-472--d40--seated'),
    ('двутавр HEB 300', 'exact', 'beam-heb-en-10365--heb-300--std'),
    ('профильная труба 100x100x5', 'exact', 'hollow-section-en-10210-2--100x100x5--std'),
    ('kątownik 50x5', 'exact', 'angle-en-10056-1--l50x50x5--std'),
    ('/api/v1/models?size=IPE%20200', 'exact', 'beam-ipe-en-10365--ipe-200--std'),
    ('/api/v1/models?size=100x100x5&category=hollow-section-en-10210-2', 'exact', 'hollow-section-en-10210-2--100x100x5--std'),
]
ok = 0
for q, want, first in CASES:
    path = q if q.startswith('/') else '/api/v1/models?q=' + urllib.parse.quote(q) + '&limit=5'
    try:
        st, a = get(path)
    except Exception as e:
        print('ERR ', q, e); continue
    r0 = a['results'][0] if a['results'] else None
    good = a['match'] == want and (first is None or (r0 and (first(r0) if callable(first) else r0['id'] == first)))
    ok += bool(good)
    print('ok  ' if good else 'FAIL', f"{q[:60]:60} → {a['match']:9} {r0['id'] if r0 else '-':42} {('≠ ' + '; '.join(r0.get('differs', []))) if r0 and r0.get('differs') else ''}")
# one model in full, the files real, the HEAD of the STEP
st, m = get('/api/v1/models/bolt-iso-4017--m12-x-60--exact')
step = next(f for f in m['files'] if f['format'] == 'step')
req = urllib.request.Request(step['url'].replace('https://dima-fomin.pl', BASE), method='HEAD', headers=UA)
with urllib.request.urlopen(req, timeout=60) as r:
    head = dict(r.headers)
size_ok = int(head.get('Content-Length', head.get('content-length', -1))) == step['bytes']
print('ok  ' if size_ok else 'FAIL', 'HEAD STEP', step['url'].split('/')[-1], head.get('Content-Type') or head.get('content-type'), head.get('Content-Length') or head.get('content-length'), 'digest' if (head.get('Repr-Digest') or head.get('repr-digest')) else 'no digest')
ok += size_ok
print(f'\n{ok} of {len(CASES) + 1} passed')
