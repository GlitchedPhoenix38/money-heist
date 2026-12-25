"""Verify the real production build and reject corrupted candidate copies."""
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

root=Path(__file__).resolve().parent.parent
archive_name='The Grand Heist - Web Candidate.zip'
assert (root/'dist/index.html').is_file(), 'Run npm run build first'
# Identify the current generated entry/chunk names, not yesterday's hashes.
assets=root/'dist/assets'
entry,=assets.glob('index-*.js')
style,=assets.glob('index-*.css')
world,=assets.glob('world-*.js')
entry=entry.relative_to(root/'dist')
style=style.relative_to(root/'dist')
world=world.relative_to(root/'dist')
sentinel=b'existing candidate must remain untouched'


def replace_html(dist, old, new):
    html=dist/'index.html'
    value=html.read_text(encoding='utf-8')
    assert old in value
    html.write_text(value.replace(old,new,1),encoding='utf-8')


def scenario(label, mutate, error=None):
    with TemporaryDirectory() as folder:
        fixture=Path(folder)
        dist=fixture/'dist'
        shutil.copytree(root/'dist',dist)
        shutil.copytree(root/'public',fixture/'public')
        (fixture/'tools').mkdir()
        shutil.copy2(root/'tools/package.py',fixture/'tools/package.py')
        archive=fixture/archive_name
        archive.write_bytes(sentinel)
        mutate(dist)
        result=subprocess.run([sys.executable,str(fixture/'tools/package.py')],capture_output=True,text=True)
        if error:
            assert result.returncode!=0,(label,result.stdout,result.stderr)
            assert error in result.stderr,(label,result.stderr)
            assert archive.read_bytes()==sentinel,label
        else:
            assert result.returncode==0,result.stderr
            with ZipFile(archive) as z:
                assert z.testzip() is None
                assert set(z.namelist())=={p.relative_to(dist).as_posix() for p in dist.rglob('*') if p.is_file()}
                for name in z.namelist():
                    assert z.read(name)==(dist/name).read_bytes(),name
        print('PASS',label)


scenario('valid production candidate',lambda d:None)
scenario('missing module entry',lambda d:(d/entry).unlink(),'Missing or empty build reference')
scenario('missing stylesheet',lambda d:(d/style).unlink(),'Missing or empty build reference')
scenario('empty dynamic world chunk',lambda d:(d/world).write_bytes(b''),'Missing or empty build reference')
scenario('missing dynamic world chunk',lambda d:(d/world).unlink(),'Missing or empty build reference')
scenario('root-relative module',lambda d:replace_html(d,'./'+entry.as_posix(),'/'+entry.as_posix()),'Invalid build reference')
scenario('external module',lambda d:replace_html(d,'./'+entry.as_posix(),'https://example.invalid/'+entry.as_posix()),'Invalid build reference')
scenario('traversal reference',lambda d:replace_html(d,'./'+entry.as_posix(),'../'+entry.as_posix()),'Invalid build reference')
scenario('missing module type',lambda d:replace_html(d,'type="module"','type="text/javascript"'),'Missing module script')
scenario('stale license',lambda d:(d/'THREE-LICENSE.txt').write_text('stale'),'Stale asset or license')
scenario('missing model',lambda d:(d/'assets/models/wren.glb').unlink(),'Missing or empty archive entry')
scenario('development reference',lambda d:(d/'index.html').write_text('localhost'),'Development reference')

scenario('missing PixelFX license',lambda d:(d/'PIXELFX-LICENSE.txt').unlink(),'Missing or empty archive entry')

scenario('missing PixelFX atlas',lambda d:(d/'assets/visuals/memory.png').unlink(),'Missing or empty archive entry')

scenario('missing generated limestone texture',lambda d:(d/'assets/textures/meridian-limestone.png').unlink(),'Missing or empty archive entry')
scenario('stale generated limestone texture',lambda d:(d/'assets/textures/meridian-limestone.png').write_bytes(b'old texture'),'Stale asset or license')
