from PIL import Image
from pathlib import Path
root = Path('docs/assets/art')
for name in ['express','wish','koko','stamps']:
    source=Image.open(root/(name+'.png')).convert('RGBA')
    print(name,source.size)
    source.thumbnail((980,560),Image.Resampling.NEAREST)
    source.save(root/(name+'.webp'),lossless=True)
    if name=='stamps':
        w,h=source.size
        for i in range(9):
            x,y=i%3,i//3
            source.crop((x*w//3,y*h//3,(x+1)*w//3,(y+1)*h//3)).save(root/f'{i+1}.png')
    if name=='koko':
        source.resize((256,256),Image.Resampling.NEAREST).save(root/'logo.png')
