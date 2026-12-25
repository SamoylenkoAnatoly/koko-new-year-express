import sys, json, subprocess
from pathlib import Path
sys.path.insert(0, str(Path('.cache/python').absolute()))
import onnxruntime as rt
import numpy as np
import parselmouth as pm
from parselmouth.praat import call

root = Path('.cache/kokoro-zh')
words = [v[0] for v in json.loads(Path('course/vocabulary.json').read_text('utf8'))]
phones = dict(item.split(':') for item in '''冬天:ㄉ中1ㄊ言1 雪:ㄒ月3 雪人:ㄒ月3ㄖㄣ2 龙:ㄌ中2
贺卡:ㄏㄜ4ㄎㄚ3 礼物:ㄌㄧ3ㄨ4 新年树:ㄒ阴1ㄋ言2ㄕㄨ4 星星:ㄒ应1ㄒ应5
俄罗斯:ㄜ2ㄌ我2ㄙㄭ1 家人:ㄐ压1ㄖㄣ2 钟声:ㄓ中1ㄕㄥ1 烟花:言1ㄏ穵1
中国:ㄓ中1ㄍ我2 春节:ㄔ文1ㄐㄝ2 舞龙:ㄨ3ㄌ中2 舞狮:ㄨ3ㄕ十1
红色:ㄏ中2ㄙㄜ4 灯笼:ㄉㄥ1ㄌ中5 福:ㄈㄨ2 鞭炮:ㄅ言1ㄆㄠ4
年夜饭:ㄋ言2ㄝ4ㄈㄢ4 饺子:ㄐ要3ㄗㄭ5 鱼:ㄩ2 橘子:ㄐㄩ2ㄗㄭ5
红包:ㄏ中2ㄅㄠ1 好运:ㄏㄠ3云4 平安:ㄆ应2ㄢ1 健康:ㄐ言4ㄎㄤ1
祝:ㄓㄨ4 你:ㄋㄧ3 新年:ㄒ阴1ㄋ言2 快乐:ㄎ外4ㄌㄜ4'''.split())
assert list(phones)==words
texts=list(phones.values())+['/'.join(phones[w] for w in ['祝','你','新年','快乐'])]+['ㄕ十'+str(i) for i in range(1,5)]
vocab=json.loads((root/'tokenizer.json').read_text('utf8'))['model']['vocab']
styles=np.fromfile(root/'zf_001.bin',np.float32).reshape(-1,256)
opt=rt.SessionOptions()
opt.intra_op_num_threads=3
model=rt.InferenceSession(str(root/'model.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
rate=24000
out=Path('docs/assets/audio')

def generate(phonemes,speed):
    tokens=[vocab[c] for c in phonemes]
    params={'input_ids':np.array([[0,*tokens,0]],np.int64),'style':styles[[len(tokens)-1]],'speed':np.array([speed],np.float32)}
    x=model.run(None,params)[0].flatten()
    peak=np.max(abs(x))
    assert peak>0.003
    active=np.flatnonzero(abs(x)>peak*0.012)
    x=x[max(0,active[0]-1440):active[-1]+2160]
    return x/peak

def features(x):
    x=x/np.max(abs(x))
    a=np.flatnonzero(abs(x)>0.017)
    x=x[a[0]:a[-1]+1]
    f=pm.Sound(x,sampling_frequency=rate).to_pitch(time_step=.005,pitch_floor=80,pitch_ceiling=450).selected_array['frequency']
    frames=np.lib.stride_tricks.sliding_window_view(x,720)[::180]*np.hanning(720)
    bins=np.mean(abs(np.fft.rfft(frames)),axis=0)
    bands=np.array([np.sum(bins[l:h]) for l,h in [(3,12),(12,24),(24,48),(48,90),(90,150),(150,225)]])
    return np.r_[len(x)/rate,np.percentile(f[f>0],[10,50,90]),bands/bands.sum()]

if '--compare' in sys.argv:
    ref=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[-1],'-ar','24000','-ac','1','-f','f32le','pipe:1']),np.float32)
    target=features(ref)
    print('reference',target.round(3))
    for i in range(1,9):
        styles=np.fromfile(root/f'zf_{i:03}.bin',np.float32).reshape(-1,256)
        z=features(generate('ㄆ要4ㄌ阳5.',1.0))
        print(i,round(np.linalg.norm((z-target)/[.1,50,30,50,.09,.09,.09,.09,.09,.09]),3),z.round(3))
    sys.exit()

def pitch(x):
    f=[]
    for i in range(0,len(x)-960,240):
        chunk=x[i:i+960]
        if np.max(abs(chunk))<0.09:continue
        a=np.correlate(chunk,chunk,'full')[959:]
        lag=60+np.argmax(a[60:200])
        if a[lag]>.38*a[0]:f.append(rate/lag)
    return [int(np.median(v)) for v in np.array_split(f,6) if len(v)]

for i in (range(34,38) if '--sample' in sys.argv else range(1,38)):
    speed=0.83 if i>=34 else 0.95 if i==33 else 1.04 if len(words[i-1])>1 else 0.91
    x=generate(texts[i-1]+'.',speed)
    isolated={2:3,4:2,19:2,23:2,29:4,30:3,34:1,35:2,36:3,37:4}
    if i in isolated:
        curves={1:[282,282,282,282],2:[192,201,245,303],3:[213,162,150,240],4:[305,263,203,153]}
        sound=pm.Sound(x,sampling_frequency=rate)
        manipulation=call(sound,'To Manipulation',0.005,105,425)
        tier=call(manipulation,'Extract pitch tier')
        start=call(tier,'Get time from index',1)
        stop=call(tier,'Get time from index',call(tier,'Get number of points'))
        assert stop-start>0.1
        call(tier,'Remove points between',0,sound.duration)
        for time,hz in zip(np.linspace(start,stop,4),curves[isolated[i]]):
            call(tier,'Add point',time,hz)
        call([tier,manipulation],'Replace pitch tier')
        x=call(manipulation,'Get resynthesis (overlap-add)').values[0]
    print(i,round(len(x)/rate,2),pitch(x) if i in isolated else '')
    assert len(x)>rate*0.19
    if '--sample' in sys.argv:continue
    fx='highpass=f=85,equalizer=f=650:t=q:w=1:g=-2,equalizer=f=1800:t=q:w=0.9:g=3,adelay=125,apad=pad_dur=1.10,loudnorm=I=-18.4:TP=-4.5:LRA=7'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0','-af',fx,'-ar','24000','-b:a','48k',str(out/f'{i:02}.mp3')],input=x.astype('<f4').tobytes(),check=True)
