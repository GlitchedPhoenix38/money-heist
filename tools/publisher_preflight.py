"""Read-only package metrics for proposed web portals; no submission or approval claim."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import hashlib, json, sys
p=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent/'The Grand Heist - Web Candidate.zip'
with ZipFile(p) as archive:
    files=[i for i in archive.infolist() if not i.is_dir()]
    names=[i.filename for i in files]
    assert archive.testzip() is None, "Corrupt archive"
    assert len(names)==len(set(names)), "Duplicate names"
    assert all(not PurePosixPath(n).is_absolute() and '..' not in PurePosixPath(n).parts and '\\' not in n for n in names), "Unsafe archive path"
    assert all(n in names for n in ['index.html','THREE-LICENSE.txt','RAPIER-LICENSE.txt']), "Missing entrypoint or license"
    total=sum(i.file_size for i in files)
    largest=max(i.file_size for i in files)
    longest=max(map(len,names))
    # Decimal MB thresholds for conservative comparison, not portal acceptance.
    results={'files':len(files),'compressed_bytes':p.stat().st_size,'uncompressed_bytes':total,
      'largest_file_bytes':largest,'longest_path_chars':longest,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),
      'itch_io_numeric_limits':len(files)<=1000 and total<=500_000_000 and largest<=200_000_000 and longest<=240,
      'crazygames_basic_numeric_limits_without_sdk':len(files)<=1500 and total<=50_000_000,
      'crazygames_mobile_numeric_size_only':total<=20_000_000}
    print(json.dumps(results,indent=2))
    assert all(results[k] for k in ['itch_io_numeric_limits','crazygames_basic_numeric_limits_without_sdk','crazygames_mobile_numeric_size_only'])
