import hashlib
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import machlab_sync as m

class TestSync(unittest.TestCase):
    def test_sync(self):
        with tempfile.TemporaryDirectory() as d:
            work = Path(d).resolve()
            root = work / 'site'
            (root / 'site').mkdir(parents=True)
            (root / 'site/hub.js').write_bytes(b'old')
            (root / 'index.html').write_bytes(b'old')
            (root / 'other.txt').write_bytes(b'keep')
            sha = 'a' * 40
            files = {k: hashlib.sha256(v).hexdigest() for k, v in
                     [('index.html', b'new'), ('site/hub.js', b'old'), ('assets/a.css', b'new')]}
            manifest = dict(files=files, commit=sha)
            with patch.object(m, 'download', side_effect=[b'new', b'bad']):
                with self.assertRaises(ValueError):
                    m.sync(root, work, manifest)
            self.assertEqual((root / 'index.html').read_bytes(), b'old')
            self.assertFalse((root / m.MARKER).exists())
            with patch.object(m, 'download', return_value=b'new') as dl:
                m.sync(root, work, manifest)
                m.sync(root, work, manifest)
                self.assertEqual(dl.call_count, 2)
            self.assertEqual((root / 'index.html').read_bytes(), b'new')
            self.assertEqual((work / 'previous/index.html').read_bytes(), b'old')
            self.assertEqual((root / 'other.txt').read_bytes(), b'keep')
            self.assertEqual((root / m.MARKER).read_text().strip(), sha)

    def test_bad_paths(self):
        for key in ['../test.js', '/file.js', 'a.php', 'a.php.js', '.htaccess', 'dir\\bad.js', m.MARKER]:
            self.assertFalse(m.valid_path(key))

if __name__ == '__main__':
    unittest.main()
