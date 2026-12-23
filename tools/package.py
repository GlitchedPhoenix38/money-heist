"""Pack only the static browser build, with index.html at the archive root."""
import hashlib, re
from tempfile import TemporaryDirectory
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent.parent
dist=root/'dist'
archive=root/'The Grand Heist - Web Candidate.zip'
if not (dist/'index.html').is_file():
    raise SystemExit('Run Build Game.bat first.')
required=['index.html','THREE-LICENSE.txt','RAPIER-LICENSE.txt']
required.extend('assets/models/'+model+'.glb' for model in ('citizen','dawn','eclipse','halo','ripple','wren'))
# Validate before replacing any previously packaged candidate.
with TemporaryDirectory(dir=root) as folder:
    candidate=Path(folder)/archive.name
    with ZipFile(candidate,'w',ZIP_DEFLATED,compresslevel=9) as z:
        for file in sorted(dist.rglob('*')):
            if file.is_symlink():
                raise SystemExit('Linked file in build: '+str(file))
            if file.is_file():
                rel=file.relative_to(dist).as_posix()
                if file.suffix.lower() not in {'.html','.js','.css','.glb','.txt'}:
                    raise SystemExit('Unexpected public file '+rel)
                z.write(file,rel)
    with ZipFile(candidate) as z:
        if z.testzip() is not None:
            raise SystemExit('Archive integrity failure')
        for name in required:
            if name not in z.namelist() or not z.getinfo(name).file_size:
                raise SystemExit('Missing or empty archive entry: '+name)
        for f in z.namelist():
            data=z.read(f)
            if data!=(dist/f).read_bytes():
                raise SystemExit('Build changed during packaging: '+f)
            if f in required and f!='index.html' and data!=(root/'public'/f).read_bytes():
                raise SystemExit('Stale asset or license: '+f)
            if f.endswith(('.js','.html','.css')):
                if re.search(rb'(localhost|127[.]0[.]0[.]1|\b[a-zA-Z]:\\|window[.]qa\b)',data):
                    raise SystemExit('Development reference in '+f)
        print(z.namelist())
    candidate.replace(archive)
print(archive.name,archive.stat().st_size,'bytes')
print('SHA256',hashlib.sha256(archive.read_bytes()).hexdigest())