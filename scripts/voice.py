import sys, json, subprocess, wave
from pathlib import Path
sys.path.insert(0, str(Path('.cache/python').absolute()))
import onnxruntime as rt
import numpy as np

root = Path('.cache/vits-melo-tts-zh_en')
words = [v[0] for v in json.loads(Path('course/vocabulary.json').read_text('utf8'))]+['祝你新年快乐']
chars=set(''.join(words))
lex={}
for row in (root/'lexicon.txt').read_text('utf8').splitlines():
    fields=row.split()
    if fields and fields[0] in chars:
        lex[fields[0]]=fields[1:]
tokens={k:int(v) for k,v in (row.split() for row in (root/'tokens.txt').read_text().splitlines())}
opt=rt.SessionOptions()
opt.intra_op_num_threads=3
model=rt.InferenceSession(str(root/'model.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
meta=model.get_modelmeta().custom_metadata_map
rate=int(meta['sample_rate'])
out=Path('docs/assets/audio')
out.mkdir(parents=True,exist_ok=True)
def tensor(values):
    if int(meta['add_blank']):
        data=[0]*(2*len(values)+1)
        data[1::2]=values
        values=data
    return np.array([values],dtype=np.int64)

def generate(phrase):
    phones=[0]
    tones=[0]
    for pos,c in enumerate(phrase):
        first,last,t,u=lex[c]
        if c=='笼' or (c=='星' and pos==1):
            t=u=5
        phones.extend([tokens[first],tokens[last]])
        tones.extend([int(t),int(u)])
    phones.extend([tokens['.'],0])
    tones.extend([0,0])
    ids=tensor(phones)
    params={'x':ids,'x_lengths':np.array([ids.shape[1]],dtype=np.int64),'tones':tensor(tones),'sid':np.array([int(meta['speaker_id'])],dtype=np.int64),'noise_scale':np.array([0.48],np.float32),'length_scale':np.array([1.32 if len(phrase)==1 else 1.18],np.float32),'noise_scale_w':np.array([0.38],np.float32)}
    return model.run(['y'],params)[0].flatten()

for i in ([1,2,8,18,19,22,33] if '--sample' in sys.argv else range(1,34)):
    if '--resume' in sys.argv and i<19:
        continue
    variants=[]
    for _ in range(4):
        x=generate(words[i-1])
        peak=np.max(abs(x))
        active=np.flatnonzero(abs(x)>peak*0.035)
        duration=(active[-1]-active[0])/rate
        variants.append((peak,duration,x))
    peak,duration,x=max(variants,key=lambda v:v[0]*min(v[1],0.5))
    print(i,round(len(x)/rate,2),round(duration,2),round(peak,5))
    assert duration>0.14 and peak>0.003
    with wave.open('.cache/voice.wav','wb') as f:
        f.setparams((1,2,rate,0,'NONE',''))
        f.writeframes((x*29000/np.max(np.abs(x))).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','.cache/voice.wav','-af','adelay=100,apad=pad_dur=0.24,loudnorm=I=-18:TP=-2:LRA=7','-ar','44100','-b:a','112k',str(out/f'{i:02}.mp3')],check=True)
