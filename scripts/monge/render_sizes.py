"""A picture of every exported size: the GLB of its first option drawn by scripts/poster.html (the light of the site's
3D view, transparent 1200 × 900) in headless Chrome, then cwebp → <dir>/<slug>/<page>/<slug>-<page>.webp, where
downloads-json.py looks for it. The view (yaw, pitch, the model's turn) is the family's in data/library.json.
Usage: python3 scripts/monge/render_sizes.py <export dir> <slug>"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
SRC, SLUG = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
item = next(i for i in json.load(open(f'{ROOT}/data/library.json')) if i['slug'] == SLUG)
yaw, pitch = item.get('view', [-30, 22]); rot = ','.join(str(x) for x in item.get('rotate', [0, 0, 0]))
plan = json.load(open(f'{SRC}/plan.json'))[SLUG]
with tempfile.TemporaryDirectory() as w:
    shutil.copy(f'{ROOT}/scripts/poster.html', f'{w}/index.html')
    os.symlink(f'{ROOT}/public/vendor', f'{w}/vendor')
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=w)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_address[1]
    for pg in plan:
        opt = pg['options'][0]['id']
        glb = f"{SRC}/{SLUG}/{pg['id']}/{opt}/{SLUG}-{pg['id']}-{opt}.glb"
        # its own name for every model: the browser keeps a file of the same name and second (304) and would draw the last one
        name = f"m-{pg['id']}.glb"
        shutil.copy(glb, f'{w}/{name}')
        png = f'{w}/m.png'
        subprocess.run([CHROME, '--headless=new', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--window-size=1200,900',
                        '--default-background-color=00000000', '--virtual-time-budget=8000', f'--user-data-dir={w}/profile',
                        f'--screenshot={png}', f'http://127.0.0.1:{port}/index.html?m={name}&yaw={yaw}&pitch={pitch}&rot={rot}&finish={item.get("finish", "steel")}'],
                       check=True, capture_output=True)
        out = f"{SRC}/{SLUG}/{pg['id']}/{SLUG}-{pg['id']}.webp"
        subprocess.run(['cwebp', '-quiet', '-q', '86', '-alpha_q', '90', png, '-o', out], check=True)
        os.remove(png); os.remove(f'{w}/{name}')
        print(pg['id'], os.path.getsize(out), flush=True)
    srv.shutdown()
