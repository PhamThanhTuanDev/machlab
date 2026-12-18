"""Run from the hosting user's home directory with Python 3.6+."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
import time
from urllib.parse import quote
from urllib.request import urlopen

BASE = 'https://raw.githubusercontent.com/PhamThanhTuanDev/machlab/'
SITE = Path.home() / 'public_html' / 'machlab.phamthanhtuan.cv'
MARKER = 'machlab-version.txt'

def valid_path(name):
    return name != MARKER and bool(re.fullmatch(
        r'(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(?:css|html|js|png|jpg|webp|woff2|svg|pdf|docx|txt|vtt|mp4)', name))

def download(path, limit):
    with urlopen(BASE + path, timeout=60) as response:
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError('Size limit: ' + path)
        return data

def sync(root, work, manifest):
    sha = manifest['commit']
    files = manifest['files']
    marker = root / MARKER
    if not re.fullmatch('[0-9a-f]{40}', sha) or not isinstance(files, dict):
        raise ValueError('Bad manifest')
    if root.resolve() != root or marker.is_symlink():
        raise ValueError('Unexpected deployment directory')
    for key in ['index.html', 'site/hub.js']:
        if key not in files or not (root / key).is_file():
            raise ValueError('Missing MạchLab site')
    if marker.exists() and marker.read_text().strip() == sha:
        return
    if len(files) > 3000:
        raise ValueError('Too many files')
    with tempfile.TemporaryDirectory(dir=str(work)) as temp:
        stage = Path(temp)
        changed = []
        for key, digest in files.items():
            if not valid_path(key) or not re.fullmatch('[a-f0-9]{64}', digest):
                raise ValueError('Unsafe path or hash: ' + key)
            target = root / key
            if target.resolve() != target or target.is_symlink():
                raise ValueError('Symlink: ' + key)
            if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == digest:
                continue
            data = download(sha + '/public/' + quote(key), 100 * 1024 * 1024)
            if hashlib.sha256(data).hexdigest() != digest:
                raise ValueError('SHA-256 mismatch: ' + key)
            staged = stage / key
            staged.parent.mkdir(exist_ok=True, parents=True)
            staged.write_bytes(data)
            changed.append(key)
        # Keep the immediately previous copy of each changed file outside the web root.
        for key in sorted(changed, key=lambda k: (k == 'index.html', k.endswith('.html'))):
            target = root / key
            if target.exists():
                backup = work / 'previous' / key
                backup.parent.mkdir(exist_ok=True, parents=True)
                shutil.copy2(str(target), str(backup))
            target.parent.mkdir(exist_ok=True, parents=True)
            (stage / key).chmod(0o644)
            os.replace(str(stage / key), str(target))
        version = stage / MARKER
        version.write_text(sha + '\n')
        version.chmod(0o644)
        os.replace(str(version), str(marker))
        print(time.strftime('%Y-%m-%d %H:%M:%S'), sha, len(changed), 'files updated')

def main():
    import fcntl
    work = Path.home() / '.machlab-sync'
    work.mkdir(mode=0o700, exist_ok=True)
    with (work / 'lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return
        raw = download('published/manifest.json?t=' + str(int(time.time() // 300)), 1024 * 1024)
        sync(SITE, work, json.loads(raw.decode('utf-8')))

if __name__ == '__main__':
    main()
