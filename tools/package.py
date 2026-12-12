"""Pack only the static browser build, with index.html at the archive root."""
import hashlib, re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent.parent
dist=root/'dist'
archive=root/'The Grand Heist - Stage 4 Web.zip'
if not (dist/'index.html').is_file():
    raise SystemExit('Run Build Game.bat first.')
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=9) as z:
    for file in sorted(dist.rglob('*')):
        if file.is_file():
            rel=file.relative_to(dist).as_posix()
            if file.suffix.lower() not in {'.html','.js','.css','.glb','.txt'}:
                raise SystemExit('Unexpected public file '+rel)
            z.write(file,rel)
with ZipFile(archive) as z:
    assert 'index.html' in z.namelist() and z.testzip() is None
    for f in z.namelist():
        data=z.read(f)
        assert data==(dist/f).read_bytes()
        if f.endswith(('.js','.html','.css')):
            assert not re.search(rb'(localhost|127[.]0[.]0[.]1|\b[a-zA-Z]:\\|window[.]qa\b)',data), f
    print(z.namelist())
print(archive.name,archive.stat().st_size,'bytes')
print('SHA256',hashlib.sha256(archive.read_bytes()).hexdigest())