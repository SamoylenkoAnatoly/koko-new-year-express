import json, shutil, subprocess, sys, time
from pathlib import Path

voice='zh-CN-XiaoxiaoNeural'
texts=[v[0] for v in json.loads(Path('course/vocabulary.json').read_text('utf8'))]+['祝你新年快乐！','狮','十','始','市']
cache=Path('.cache/xiaoxiao')
cache.mkdir(parents=True,exist_ok=True)

def check(path):
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))['streams'][0]
    if (info['codec_name'],info['sample_rate'],info['channels'],info['bit_rate'])!=('mp3','24000',1,'48000'):
        raise ValueError(f'Некорректный формат: {path}')
    pcm=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-'])
    samples=memoryview(pcm).cast('h')
    peak=max(map(abs,samples))
    active=[j for j,v in enumerate(samples) if abs(v)>max(180,peak*.02)]
    if not active or len(active)<1300 or peak>=32767:
        raise ValueError(f'Проверить уровень: {path}')
    return [round(active[0]/24000,3),round(active[-1]/24000,3)]

bounds={}
for i,text in enumerate(texts,1):
    dest=cache/f'{i:02}.mp3'
    stamp=dest.with_suffix('.txt')
    if not (dest.exists() and stamp.exists() and stamp.read_text('utf8')==voice+text):
        tmp=dest.with_suffix('.part.mp3')
        for attempt in range(3):
            try:
                subprocess.run([sys.executable,'-m','edge_tts','--voice',voice,'--text',text,'--write-media',str(tmp)],check=True,timeout=35)
                check(tmp)
                tmp.replace(dest)
                stamp.write_text(voice+text,encoding='utf8')
                break
            except (subprocess.SubprocessError,ValueError,IndexError):
                if attempt==2:raise
                time.sleep(2**(attempt+1))
    bounds[str(i)]=check(dest)
    print(i,bounds[str(i)],flush=True)
if '--install' in sys.argv:
    for i in range(1,38):
        shutil.copyfile(cache/f'{i:02}.mp3',Path('docs/assets/audio')/f'{i:02}.mp3')
    Path('course/speech.json').write_text(json.dumps(bounds,indent=2)+'\n',encoding='utf8')
