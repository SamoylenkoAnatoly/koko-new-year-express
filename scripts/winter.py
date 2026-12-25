from PIL import Image,ImageDraw,ImageOps
from pathlib import Path
from random import Random
base=Path('docs/assets/art')
rng=Random(91)
blue='#184465';ice='#b9e8ff';white='#fff9ed';gold='#ffd664';red='#b92936';green='#0d5448';dark='#092b43';wood='#884031'

def sprite(name,cx,y,w,flip=False):
    obj=Image.open(base/(name+'.png')).convert('RGBA')
    obj.thumbnail((w,w),Image.Resampling.NEAREST)
    if flip:obj=ImageOps.mirror(obj)
    im.paste(obj,(int(cx-obj.width/2),y-obj.height),obj)

def flakes(count):
    for _ in range(count):
        x,y=rng.randrange(im.width),rng.randrange(im.height)
        d.point((x,y),white)
        if rng.random()<.12:
            d.line((x-1,y,x+1,y),white);d.line((x,y-1,x,y+1),white)

def string(x,y,w,bend=9):
    pts=[(x+t,y+int(bend*4*t*(w-t)/w**2)) for t in range(w+1)]
    d.line(pts,green,3)
    for j,(u,v) in enumerate(pts[4::9]):
        d.line((u,v,u,v+3),dark)
        d.ellipse((u-1,v+2,u+2,v+6),[gold,'#ff6167','#5ef8d5'][j%3]);d.point((u,v+3),white)

def pine(x,y,s):
    d.ellipse((x-s//2,y-5,x+s//2,y+2),'#76abc6')
    d.rectangle((x-2,y-9,x+2,y),wood)
    for t in range(3):
        b=y-4-t*s//4;w=int(s*(.44-.075*t));h=int(s*.56)
        d.polygon([(x-w,b),(x,b-h),(x+w,b)],'#0a454a')
        d.polygon([(x-w,b-3),(x,b-h),(x+w,b-3),(x,b-7)],'#208273')
        d.polygon([(x-w,b-6),(x,b-h-2),(x+w,b-6),(x+3,b-10),(x-2,b-8)],'#d6f6ff')

def house(x,y,w,h,china=False,color=wood):
    a=x-w//2;b=y-h
    d.ellipse((a-5,y-7,x+w//2+6,y+4),'#719ab9')
    d.rectangle((a,b,a+w,y),dark);d.rectangle((a+2,b+1,a+w-2,y-2),color)
    d.rectangle((a+w-8,b,a+w-2,y-2),'#542b36')
    for k in range(a+5,a+w-9,11):
        d.rectangle((k-1,b+5,k+7,b+16),dark);d.rectangle((k,b+6,k+6,b+15),gold)
        d.line((k,b+7,k+6,b+7),white);d.line((k+3,b+6,k+3,b+15),wood);d.line((k,b+11,k+6,b+11),wood)
    d.rectangle((x-4,y-12,x+4,y),dark);d.rectangle((x-2,y-10,x+2,y-6),gold)
    if not china:
        d.rectangle((x+5,b-16,x+10,b-5),wood);d.rectangle((x+4,b-18,x+11,b-16),white)
        d.polygon([(a-4,b+4),(a+7,b-13),(a+w-5,b-13),(a+w+4,b+4)],dark)
        d.polygon([(a-4,b),(a+7,b-15),(a+w-5,b-15),(a+w+4,b)],ice)
        d.polygon([(a-4,b-3),(a+7,b-16),(a+w-6,b-16),(a+w+2,b-4)],white)
    else:
        for dy in [0,-13]:
            v=b+dy;u=a-6-dy//2;r=x+w//2+6+dy//2
            d.rectangle((u+10,v-12,r-10,v),red)
            d.polygon([(u,v-7),(u+8,v-4),(x,v-14),(r-8,v-4),(r,v-7),(r-4,v+2),(u+4,v+2)],dark)
            d.line([(u,v-8),(u+9,v-6),(x,v-15),(r-9,v-6),(r,v-8)],ice,3)
            d.line((u+3,v+1,r-3,v+1),gold,2)
        for u in [a,a+w]:
            d.ellipse((u-4,b+4,u+4,b+14),'#ff3d28');d.line((u,b+5,u,b+12),gold,2);d.line((u,b+14,u,b+18),gold)
    string(a,b+1,w,2)

def save(name,scale):
    im.resize((im.width*scale,im.height*scale),Image.Resampling.NEAREST).save(base/(name+'.webp'),lossless=True)

for i in [1,2]:
    im=ImageOps.fit(Image.open(base/f'album-{i}.png').convert('RGB'),(640,480),method=Image.Resampling.LANCZOS)
    im.save(base/f'album-{i}.webp',quality=92)
for _ in range(400):
    rng.randrange(224),rng.randrange(168),rng.random()

im=Image.new('RGB',(480,480),'#a2d0e3');d=ImageDraw.Draw(im)
for _ in range(290):
    x,y=rng.randrange(480),rng.randrange(480);s=rng.randint(6,42)
    d.ellipse((x-s,y-s//2,x+s,y+s//2),rng.choice(['#acd4e8','#bbe1ee','#97c6dc']))
for j in range(7):
    path=[(0,j*80+14),(147,j*80-7),(333,j*80+20),(480,j*80-13)]
    d.line(path,'#7ca9c8',24);d.line(path,'#e1f4fa',18)
for x in [65,216,367]:d.line([(x,0),(x+43,125),(x-13,260),(x+31,480)],'#d8f6ff',16)
for x in range(0,480,14):pine(x,23,rng.randint(20,50))
for y in [58,125,194,274,351,438]:
    for x in range(14,490,62):
        if 125<x<346 and 170<y<300:continue
        if rng.random()<.24:pine(x,y,48)
        else:house(x,y,rng.randrange(36,55),rng.randrange(21,34),y>290 or (y>175 and x>330),rng.choice([wood,red,green,'#375784']))
for x in range(0,480,21):pine(x,483,rng.randrange(20,44))
for y in range(18,470,27):
    for x in [6,472]:pine(x,y,rng.randrange(16,44))
d.ellipse((106,187,264,275),white,blue,3);d.ellipse((113,192,258,268),'#4faad0',ice,4)
for i in range(32):
    x,y=rng.randint(136,216),rng.randint(208,248);d.line((x,y,x+12,y-4),ice)
for x in range(175,201,4):d.line((x,179,x,282),wood,3)
for x in [174,201]:d.line((x,179,x,282),red,3)
sprite('2',261,258,118);sprite('3',396,108,97);sprite('9',404,442,97);sprite('1',70,107,48)
for x,y in [(38,301),(221,380),(337,325),(450,301),(177,453)]:sprite('5',x,y,32)
for y in [95,310,416]:
    for x in range(0,480,120):string(x,y,120,14)
flakes(530);save('city',2)

im=Image.new('RGBA',(64,330));d=ImageDraw.Draw(im)
for y in range(-20,355,7):
    x=32+int(7*__import__('math').sin(y*6.283/110))
    for side in [-1,1]:
        for j in range(6):
            dx=side*rng.randrange(8,24);dy=rng.randrange(6,26)
            d.line((x,y,x+dx,y+dy),rng.choice(['#197354','#124333','#359065','#176449']),3)
            if j==2:d.line((x+dx,y+dy,x+dx-3*side,y+dy-3),ice,2)
for y in range(0,330,22):
    x=19 if y%44==0 else 43
    d.ellipse((x-5,y-5,x+5,y+5),'#d3873a');d.ellipse((x-3,y-3,x+3,y+3),'#fff4af')
for y,name in [(50,'bow'),(99,'bell'),(158,'snow'),(215,'gift'),(265,'5'),(317,'star')]:sprite(name,32,y,38)
save('bough',2)
