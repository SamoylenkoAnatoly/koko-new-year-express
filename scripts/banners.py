from pathlib import Path
from PIL import Image, ImageDraw

root=Path('docs/assets/art')
for theme in ['winter','spring']:
    source=Image.open(root/f'{theme}-tasks.png').convert('RGB')
    source.thumbnail((1000,460),Image.Resampling.LANCZOS)
    source.save(root/f'{theme}-tasks.webp',quality=90)

strip=Image.new('RGBA',(840,92),'#172346')
d=ImageDraw.Draw(strip)
for i in range(10):
    x=i*84
    d.line((x,10,x+42,30,x+84,10),fill='#4eac90',width=5)
    for j in range(3):
        u=x+14+j*28
        v=34 if j==1 else 22
        d.rectangle((u-3,v-6,u+3,v+4),'#385977')
        d.ellipse((u-7,v+1,u+7,v+18),['#ffb938','#ff6972','#78f8e6'][(i+j)%3])
        d.rectangle((u-3,v+4,u,v+8),'#fff4ce')
for i,name in enumerate(['2','snow','gift','bell','1','star','7','snow','2']):
    icon=Image.open(root/f'{name}.png').convert('RGBA')
    icon.thumbnail((74,74),Image.Resampling.NEAREST)
    strip.alpha_composite(icon,(i*97+32-icon.width//2,90-icon.height))
strip.save(root/'winter-lights.png')
