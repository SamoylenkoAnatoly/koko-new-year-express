from pathlib import Path
from urllib.request import urlretrieve

cache = Path('.cache/kokoro-zh')
cache.mkdir(parents=True, exist_ok=True)
base = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.1-zh-ONNX/resolve/6cc0f0d2ebe369a68b0df87c2b65c1af8c0ac3e3/'
for item in ['tokenizer.json', 'voices/zf_001.bin', 'onnx/model.onnx']:
    path = cache / Path(item).name
    if not path.exists():
        temp = path.with_suffix('.part')
        urlretrieve(base + item, temp)
        temp.replace(path)
    print(path.name, path.stat().st_size)
