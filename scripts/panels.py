import json
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont

art=Path('docs/assets/art')
panels=json.loads(Path('course/panels.json').read_text('utf8'))
for i in range(3,9):
    img=Image.open(art/f'tale-{i}.png').convert('RGB')
    img.thumbnail((900,700),Image.Resampling.LANCZOS)
    img.save(art/f'tale-{i}.webp',quality=93)

def font(size,face='segoeui.ttf'):
    return ImageFont.truetype(face,size)

def text(s,y,size,color,face='segoeui.ttf',wrap=False):
    f=font(size,face)
    rows=['']
    for word in s.split():
        part=(rows[-1]+' '+word).strip()
        if wrap and d.textlength(part,font=f)>958: rows.append(word)
        else: rows[-1]=part
    for row in rows:
        assert d.textlength(row,font=f)<=1004,row
        d.text((540,y),row,font=f,fill=color,anchor='mt')
        y+=int(size*1.35)
    return y

for i,(file,kicker,title,body) in enumerate(panels,1):
    bg='#073b35' if i%2 else '#fff4d8'
    fg='#fff8e9' if i%2 else '#123e38'
    accent='#ffda78' if i%2 else '#942437'
    im=Image.new('RGB',(1080,1800),bg)
    d=ImageDraw.Draw(im)
    height=608 if i in (2,5) else 515
    img=ImageOps.fit(Image.open(art/file).convert('RGB'),(1040,height),method=Image.Resampling.LANCZOS,centering=(.5,.48))
    im.paste(img,(20,0))
    d.rectangle((19,height,1060,height+7),'#efba54')
    y=text(kicker,height+44,38,accent,'segoeuib.ttf')
    y=text(title,y+8,64,fg,'segoeuib.ttf',True)
    if i==4:
        y=text('福',y,92,accent,'msyh.ttc')
        y=text('fú · счастье',y-17,45,accent,'segoeuib.ttf')
    if i==6:
        y=text('祝你新年快乐！',y+5,84,accent,'msyh.ttc')
        y=text('Zhù nǐ xīnnián kuàilè!',y-9,46,fg,'segoeuib.ttf')
        y=text('Желаю тебе счастливого Нового года!',y,43,accent,'segoeuib.ttf',True)
    y=text(body,y+13,45,fg,wrap=True)
    if i==6:
        y=text('Материалы созданы с помощью ИИ. Произношение озвучено синтезированным голосом на путунхуа.',y+22,36,fg,wrap=True)
    y+=40
    assert y<1800
    for x in (4,1064):d.rectangle((x,0,x+10,y),'#eabb63')
    for x in range(36,1050,36):d.rectangle((x,y-17,x+11,y-11),'#cf9749')
    im.crop((0,0,1080,y)).save(art/f'poster-{i}.webp',quality=94,method=6)

sheet=Image.new('RGB',(960,900),'#0a332b')
for i,file in enumerate([f'tale-{n}.webp' for n in range(3,9)]+[f'poster-{n}.webp' for n in range(1,7)]):
    t=Image.open(art/file);t.thumbnail((236,290));sheet.paste(t,((i%4)*240,(i//4)*300))
sheet.save('.cache/proof.jpg',quality=92)
