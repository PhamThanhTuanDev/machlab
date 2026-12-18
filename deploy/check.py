"""Kiểm tra cây web và tạo danh sách tệp được phép xuất bản."""
import hashlib
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
from machlab_sync import valid_path

ROOT = Path('public').resolve()

class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ('href', 'src', 'poster') or not value:
                continue
            u = urlsplit(value)
            if u.scheme or u.netloc or not u.path:
                continue
            target = unquote(u.path)
            p = ((ROOT if target.startswith('/') else self.page.parent) / target.lstrip('/')).resolve()
            if p.is_dir():
                p /= 'index.html'
            if ROOT not in p.parents or p.relative_to(ROOT).as_posix() not in self.files:
                raise ValueError(f'{self.page} → {target}')

def build():
    files = {}
    for p in sorted(ROOT.rglob('*')):
        key = p.relative_to(ROOT).as_posix()
        if p.is_symlink():
            raise ValueError(key)
        if p.is_dir():
            continue
        if not valid_path(key) or not p.is_file():
            raise ValueError(key)
        files[key] = hashlib.sha256(p.read_bytes()).hexdigest()
        if p.suffix == '.js':
            subprocess.run(['node', '--check', str(p)], check=True)
    assert 'index.html' in files and 'site/hub.js' in files
    for name in files:
        if name.endswith('.html'):
            checker = Links()
            checker.files = files
            checker.page = ROOT / name
            checker.feed(checker.page.read_text(encoding='utf-8-sig'))
            checker.close()
    print(f'OK • {len(files)} tệp')
    if len(sys.argv) > 1:
        sha = sys.argv[1]
        if not re.fullmatch('[0-9a-f]{40}', sha):
            raise ValueError('Sai mã commit')
        Path('manifest.json').write_text(json.dumps(dict(commit=sha, files=files), sort_keys=True), encoding='utf-8')

if __name__ == '__main__':
    build()
