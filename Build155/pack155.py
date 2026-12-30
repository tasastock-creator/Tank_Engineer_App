#!/usr/bin/env python3
"""Build both portable desktop archives directly from Build 155 web sources.

Run: python3 pack110.py. The historical desktop155/common/web copy is never read.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import re
import stat

ROOT = Path(__file__).resolve().parent
WEB = ROOT / 'build155' / 'Tank_Engineer_App'
COMMON = ROOT / 'desktop155' / 'common'
OUT = ROOT / 'delivery155'
ASSETS = ('index.html', 'studio.css', 'rev002.css', 'jobs.css', 'navigation63.css', 'materials63.css','sources64.css','review64.css','workflow65.css','freecad66.css', 'sw.js',
          'manifest.webmanifest', 'icon-192.png', 'icon-512.png')
PLATFORMS = {'APPLE_MAC': 'command', 'WINDOWS_PC': 'cmd'}


def web_snapshot(web):
    """Read web assets once per run so both packages contain identical code."""
    assets = {key: (web / key).read_bytes() for key in ASSETS}
    for f in sorted((web / 'js').rglob('*')):
        if f.is_symlink():
            raise ValueError(f'Unexpected symlink in web assets: {f}')
        if not f.is_file() or f.name.startswith('.'):
            continue
        if f.suffix not in {'.js', '.wasm', '.gz'} and not (
                'refs111' in f.parts and f.suffix in {'.txt','.png'} or 'vendor-license' in f.parts and f.suffix in {'.md', '.txt'}):
            raise ValueError(f'Unexpected file in js/: {f}')
        assets[f.relative_to(web).as_posix()] = f.read_bytes()
    index = assets['index.html'].decode('utf-8')
    if not re.search(r'Revision\s+068', index, re.I) or 'rev=001' in index:
        raise ValueError('Expected Revision 068 index.html with current script references.')
    required = {'js/lab110.js','js/analysis74.js','js/centre74.js','js/freecad66.js','js/transfer66.js','freecad66.css','rev002.css', 'js/model61.js', 'js/cad61.js', 'js/sheets61.js', 'js/local61.js', 'js/job62.js', 'js/job62-ui.js', 'js/job62-views.js','js/navigation63.js','navigation63.css','materials63.css','review64.css','sources64.css','js/review64-ui.js','js/review64-ai.js','js/review64-core.js','js/review64-sources.js','workflow65.css','js/maps65.js','js/site65.js','js/cloud65.js','js/detail65.js','js/records65.js','js/workflow65.js'}
    for key in required:
        if key not in index or key not in assets:
            raise ValueError(f'Missing web module or index reference: {key}')
    if 'rev001' in assets['sw.js'].decode('utf-8').splitlines()[0].lower():
        raise ValueError('Service worker still uses the previous cache.')
    json.loads(assets['manifest.webmanifest'])
    if not all(assets.values()):
        raise ValueError('Empty app asset.')
    return {'web/' + k: v for k, v in assets.items()}


def make_files(platform, common, webfiles):
    ext = PLATFORMS[platform]
    launcher = f'START_HERE_{platform}_REV068.{ext}'
    files = {launcher: (common / ('Start_Tank_Engineer.' + ext)).read_bytes()}
    readme = (common / 'README_DESKTOP.txt').read_text(encoding='utf-8')
    for name in PLATFORMS:
        block = re.compile(r'\[' + name + r'\]\n(.*?)\[/' + name + r'\]\n', re.S)
        readme = block.sub(lambda m: m.group(1) if name == platform else '', readme)
    if launcher not in readme:
        raise ValueError('Launcher name missing from the platform README.')
    files['README_DESKTOP.txt'] = readme.replace('\n', '\r\n' if ext == 'cmd' else '\n').encode()
    for suffix in ('cjs', 'py') + (('ps1',) if ext == 'cmd' else ()):
        key = 'desktop-server.' + suffix
        files[key] = (common / key).read_bytes()
        if b'Build 155 Revision 068 Desktop' not in files[key] or b'?rev=068' not in files[key]:
            raise ValueError(f'Stale desktop runtime: {key}')
    # Engine scripts live beside the web directory, outside the HTTP GET allowlist.
    for name in ('__init__.py','bridge.cjs','bridge.py','geometry.py','worker.py'):
        files['freecad/'+name]=(common/'freecad'/name).read_bytes()
    files['FREECAD_SETUP.txt']=(common/'FREECAD_SETUP.txt').read_bytes()
    for key in ('study110.py','SOLVER_GUIDE.txt','SCOPE_051.md'):
        files[key]=(common/key).read_bytes()
    files.update(webfiles)
    return files


def archive(path, files):
    prefix = path.stem + '/'
    with ZipFile(path, 'w', compression=ZIP_DEFLATED, compresslevel=2) as z:
        for name, data in files.items():
            info = ZipInfo(prefix + name, (2026, 12, 30, 0, 0, 0))
            info.create_system = 3
            mode = 0o755 if name.endswith('.command') else 0o644
            info.external_attr = (stat.S_IFREG | mode) << 16
            z.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=2)
    with ZipFile(path) as z:
        if z.testzip() or len(z.infolist()) != len(files):
            raise ValueError(f'Archive failed integrity check: {path}')
        for name, data in files.items():
            if z.read(prefix + name) != data:
                raise ValueError(f'Archive differs from source: {name}')
        launchers = [f for f in z.infolist() if f.filename.endswith(('.command', '.cmd'))]
        if len(launchers) != 1:
            raise ValueError('Expected exactly one platform launcher.')
        start = launchers[0]
        if start.filename.endswith('.command') and not (start.external_attr >> 16) & 0o111:
            raise ValueError('Mac launcher missing executable permission.')


def build(web=WEB, common=COMMON, out=OUT):
    snapshot = web_snapshot(web)
    out.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=out) as tmp:
        pending = []
        for platform in PLATFORMS:
            path = Path(tmp) / f'Tank_Engineer_Pro_REV_068_{platform}.zip'
            files = make_files(platform, common, snapshot)
            archive(path, files)
            pending.append(path)
        for path in pending:
            dest = out / path.name
            path.replace(dest)
            print(f'{dest}   {dest.stat().st_size:,} bytes   {len(snapshot)} web assets')


if __name__ == '__main__':
    build()
