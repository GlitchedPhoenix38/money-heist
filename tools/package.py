"""Pack only the static browser build, with index.html at the archive root."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent.parent
dist=root/'dist'
archive=root/'The Grand Heist - Stage 3 Web.zip'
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
        assert z.read(f)==(dist/f).read_bytes()
    print(z.namelist())
print(archive.name,archive.stat().st_size,'bytes')