from pathlib import Path
import tarfile
import urllib.request

cache = Path('.cache')
cache.mkdir(exist_ok=True)
name = 'vits-melo-tts-zh_en'
archive = cache / (name + '.tar.bz2')
if not archive.exists():
    tmp = archive.with_suffix('.part')
    urllib.request.urlretrieve('https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/' + archive.name, tmp)
    tmp.replace(archive)
with tarfile.open(archive, 'r:bz2') as f:
    for item in ('model.onnx', 'tokens.txt', 'lexicon.txt', 'LICENSE'):
        f.extract(name + '/' + item, path=cache, filter='data')
