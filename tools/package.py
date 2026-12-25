"""Pack only the static browser build, with index.html at the archive root."""
import hashlib, re
from tempfile import TemporaryDirectory
from pathlib import Path, PurePosixPath
from html.parser import HTMLParser
from urllib.parse import urlsplit
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
class BuildEntries(HTMLParser):
    """Collect the executable/style entrypoints used by the generated HTML."""
    def __init__(self):
        super().__init__()
        self.refs=[]
        self.module=False
        self.style=False

    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if tag=='base':
            raise SystemExit('Unexpected base URL in index.html')
        if tag=='script' and 'src' in attrs:
            self.refs.append((attrs['src'],'.js'))
            self.module |= attrs.get('type')=='module'
        if tag=='link':
            rel=(attrs.get('rel') or '').lower().split()
            if 'stylesheet' in rel:
                self.refs.append((attrs.get('href'),'.css'))
                self.style=True
            if 'modulepreload' in rel:
                self.refs.append((attrs.get('href'),'.js'))


def verify_reference(z, source, value, suffix):
    # Static Vite entry/chunk references must remain relative under a nested
    # hosting path. No network, root-relative or traversal dependencies.
    url=urlsplit(value or '')
    path=PurePosixPath(url.path)
    if (not value or url.scheme or url.netloc or url.query or url.fragment
            or path.is_absolute() or '..' in path.parts
            or '\\' in value or '%' in value or path.suffix!=suffix):
        raise SystemExit('Invalid build reference in '+source+': '+str(value))
    name=(PurePosixPath(source).parent/path).as_posix()
    if name not in z.namelist() or not z.getinfo(name).file_size:
        raise SystemExit('Missing or empty build reference in '+source+': '+name)


def verify_entrypoints(z):
    entries=BuildEntries()
    entries.feed(z.read('index.html').decode('utf-8'))
    entries.close()
    if not entries.module or not entries.style:
        raise SystemExit('Missing module script or stylesheet in index.html')
    for value,suffix in entries.refs:
        verify_reference(z,'index.html',value,suffix)
    # Match Vite's emitted literal relative JS imports (both lazy and static).
    # This is a build-integrity check, not a general JavaScript parser.
    for source in z.namelist():
        if source.endswith('.js'):
            data=z.read(source).decode('utf-8')
            for value in re.findall(r"""\b(?:import\s*\(\s*|import\s*|from\s*)["']((?:\./|\.\./)[^"'\s]+\.js)["']""", data):
                verify_reference(z,source,value,'.js')


root=Path(__file__).resolve().parent.parent
dist=root/'dist'
archive=root/'The Grand Heist - Web Candidate.zip'
if not (dist/'index.html').is_file():
    raise SystemExit('Run Build Game.bat first.')
required=['index.html','THREE-LICENSE.txt','RAPIER-LICENSE.txt','PIXELFX-LICENSE.txt']
required.extend('assets/visuals/'+name+'.png' for name in ('diamond','memory','reward','achievement'))
required.append('assets/textures/meridian-limestone.png')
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
                if file.suffix.lower() not in {'.html','.js','.css','.glb','.txt','.png'}:
                    raise SystemExit('Unexpected public file '+rel)
                # Normalize archive metadata so identical static builds produce the same recovery ZIP.
                info=ZipInfo(rel,date_time=(1980,1,1,0,0,0))
                info.create_system=3
                info.external_attr=0o100644<<16
                z.writestr(info,file.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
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
        verify_entrypoints(z)
        print(z.namelist())
    candidate.replace(archive)
print(archive.name,archive.stat().st_size,'bytes')
print('SHA256',hashlib.sha256(archive.read_bytes()).hexdigest())