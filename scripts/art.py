from PIL import Image, ImageDraw, ImageFilter
import sys
from pathlib import Path
root = Path('docs/assets/art')
for name in ([] if '--icons' in sys.argv else ['express','wish','koko','stamps']):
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

sheet=Image.open(root/'winter-a.png').convert('RGBA')
for i,name in enumerate('winter sky snow person card gift calendar star ru family clock fireworks cn spring dragon lion'.split()):
    x,y=i%4,i//4
    size=sheet.width/4
    tile=sheet.crop((round(x*size),round(y*size),round((x+1)*size),round((y+1)*size)))
    tile.putdata([(r,g,b,0 if max(r,g)<32 and b<55 else a) for r,g,b,a in tile.get_flattened_data()])
    tile.resize((144,144),Image.Resampling.LANCZOS).save(root/f'{name}.png')

ink='#27153e'; red='#ec354e'; dark='#a51e47'; gold='#ffbd39'; light='#fff097'; ice='#daffff'; blue='#438bda'; mint='#53e2b3'; wood='#b75d35'; orange='#ff822a'; pink='#ff9fbb'

def paint(name, commands):
    im=Image.new('RGBA',(32,32))
    d=ImageDraw.Draw(im)
    for kind,color,coords,*params in commands:
        if kind=='p': d.polygon(coords,color)
        elif kind=='r': d.rectangle(coords,color)
        elif kind=='o': d.ellipse(coords,color)
        elif kind=='l': d.line(coords,color,params[0] if params else 2)
        elif kind=='a': d.arc(coords,*params,color,width=2)
    rim=Image.new('RGBA',im.size,ink)
    rim.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(3)))
    rim.alpha_composite(im)
    rim.resize((128,128),Image.Resampling.NEAREST).save(root/f'{name}.png')

def P(c,*v): return 'p',c,v
def R(c,*v): return 'r',c,v
def O(c,*v): return 'o',c,v
def L(c,*v): return 'l',c,v
def A(c,*v): return 'a',c,v[:4],*v[4:]
def spark(x,y): return P(light,x,y-4,x+1,y-1,x+4,y,x+1,y+1,x,y+4,x-1,y+1,x-4,y,x-1,y-1)
heart=P(red,3,9,7,5,12,5,16,9,20,5,25,5,29,9,29,15,16,28,3,15)
paint('pulse',[heart,L(pink,5,11,8,7,11,7),L(ice,3,15,10,15,13,11,16,20,20,14,28,14)])
paint('luck',[P(dark,16,1,30,16,16,30,1,16),P(gold,16,3,29,16,16,29,3,16),P(red,16,5,27,16,16,27,5,16),P(light,9,14,12,11,16,14,20,11,23,14,16,22)])
paint('ribbon',[P(dark,3,8,26,5,29,16,8,24,26,22,25,28,3,26,2,18,24,10,3,13),P(red,3,8,26,5,29,12,5,23,4,19,23,10,3,13),L(pink,6,9,24,7)])
paint('bow',[P(dark,15,14,5,28,11,26,13,29,17,17,22,29,24,24,29,27,19,13),P(red,3,5,9,5,16,12,24,5,29,7,28,18,23,21,16,16,7,21,3,17),L(pink,5,8,9,8,12,11),L(pink,20,12,25,8),R(gold,13,11,19,17),R(light,14,12,16,14)])
paint('crackers',[L(gold,16,2,16,27)]+[v for y in (5,12,19) for v in [P(red,12,y,15,y+3,7,y+9,4,y+6),P(red,20,y,17,y+3,25,y+9,28,y+6),L(gold,6,y+5,9,y+8),L(gold,26,y+5,23,y+8)]])
paint('fish',[P(orange,18,16,29,7,27,16,29,25),O(orange,2,8,23,23),O(gold,3,8,21,19),P(red,10,8,18,4,20,9),O(ice,5,11,10,16),O(ink,6,12,8,15),A(red,9,10,15,20,300,60),P(orange,13,16,20,13,18,18)])
paint('orange',[O(wood,4,8,28,29),O(orange,4,7,27,26),O(gold,6,9,17,18),L(light,8,14,11,11),P(mint,15,9,20,3,28,3,25,7),L(wood,14,4,16,10)])
paint('rice',[O(ice,5,8,27,21),O(ice,10,5,22,12),R(gold,14,8,15,9),R(gold,21,11,22,12),R(blue,12,23,20,26),P(blue,3,15,29,15,26,22,20,25,12,25,6,22),R(mint,4,16,27,18),L(ice,8,20,12,22)])
paint('feast',[R(wood,6,18,9,28),R(wood,23,18,26,28),O(dark,2,10,30,24),O(red,2,8,30,21),O(ice,4,11,14,17),O(ice,17,12,28,18),O(orange,19,13,25,16),O(mint,6,12,11,15),O(ice,10,6,22,12),O(gold,12,7,19,10),L(ice,14,5,13,2)])
paint('coin',[O(wood,3,4,29,29),O(gold,3,2,29,27),O(orange,7,6,25,23),O(gold,8,8,24,22),R(wood,12,11,20,19),R(ink,13,12,19,18),spark(7,7),spark(25,21)])
paint('shield',[P(gold,4,7,16,2,28,7,27,19,23,25,16,29,9,25,5,19),P(blue,7,9,16,5,25,9,24,18,16,26,8,18),L(ice,10,15,15,20,22,11)])
paint('wand',[L(wood,4,28,21,11),L(gold,3,27,20,10),P(gold,21,2,23,7,29,8,25,12,26,18,21,15,16,18,17,12,13,8,19,7),spark(21,10),spark(9,8),spark(23,23)])
paint('smile',[O(orange,3,3,29,29),O(gold,3,2,28,26),A(ink,8,9,13,15,180,359),A(ink,19,9,24,15,180,359),P(ink,8,17,24,17,20,23,13,23),R(red,14,21,19,23),R(pink,5,15,8,16),R(pink,24,15,26,16)])
paint('trophy',[A(gold,2,7,14,19,60,300),A(gold,18,7,30,19,240,120),R(orange,14,17,18,26),P(gold,7,5,25,5,23,16,18,21,13,21,8,16),R(light,7,5,25,7),R(wood,9,25,23,28),spark(15,13)])
paint('box',[R(wood,4,10,28,26),R(orange,4,11,28,20),R(gold,3,7,29,12),R(light,6,8,22,9),R(ink,13,13,19,19),R(gold,14,14,18,17)])
paint('axe',[L(wood,6,29,20,3),L(orange,5,28,19,2),P(blue,12,4,28,10,26,18,21,20,16,12,10,10),P(ice,21,18,26,15,28,10,29,15,26,20,21,21)])
paint('net',[R(blue,4,4,28,24)]+[R(ink,x,y,x+4,y+3) for y in (6,12,18) for x in (6,13,20)]+[L(gold,3,3,29,3),L(wood,16,25,16,30)])
paint('house',[R(wood,6,13,26,27),R(gold,10,16,21,24),L(wood,15,16,15,24),L(wood,10,20,21,20),P(red,2,14,16,2,30,14),L(ice,2,14,16,2,29,14),R(ice,3,27,29,29)])
paint('bell',[O(gold,13,3,19,9),O(orange,12,21,20,28),P(gold,4,23,9,17,9,10,13,6,20,6,24,11,24,17,29,23),R(light,11,10,13,17),R(orange,5,22,28,24)])
paint('sound',[P(blue,3,12,9,12,16,6,16,26,9,20,3,20),R(mint,4,13,7,18)]+[A(ice,16-r,16-r,16+r,16+r,310,50) for r in (5,9,13)])
paint('smoke',[O(blue,6,4,19,13),O(ice,11,2,24,11),O(ice,4,8,15,15),O(blue,10,13,20,20),O(ice,15,20,21,24),O(blue,12,25,16,28)])
paint('target',[O(c,16-r,16-r,16+r,16+r) for r,c in [(13,red),(10,ice),(7,red),(4,ice),(2,red)]]+[L(ink,16,16,28,4),R(gold,25,3,29,7)])
paint('wall',[R(blue,4,11,28,27),R(ink,13,18,19,27)]+[R(ice,x,6,x+4,12) for x in (4,14,24)]+[L(mint,5,15,27,15),L(mint,5,21,11,21),L(mint,21,21,27,21)])
paint('knot',[L(red,16,1,16,29),L(red,13,20,13,28),L(red,19,20,19,28),L(gold,16,3,27,13,16,23,5,13,16,3),L(red,16,6,23,13,16,20,9,13,16,6),O(gold,13,10,19,16)])
for name,arms,legs in [('dance',(4,5,11,14,20,14,28,4),(5,23,15,18,23,29)),('runner',(3,15,10,11,21,16,28,11),(3,21,10,24,16,18,23,20,19,29))]:
    paint(name,[L(ice,*legs),L(gold,*arms),P(red,12,11,19,11,21,20,10,20),O(light,12,3,20,10),R(red,11,3,21,5)])
paint('paint',[O(gold,3,4,28,26),O(ink,17,17,23,23),O(red,6,12,11,17),O(mint,12,7,17,12),O(blue,20,9,24,13),L(wood,6,27,26,7)])
paint('cage',[O(gold,13,2,18,7),A(gold,5,6,26,25,180,360),R(wood,4,24,27,27),L(gold,5,14,26,14)]+[L(gold,x,14,x,24) for x in range(5,27,5)])
paint('rope',[A(orange,4,3,28,24,65,344),A(gold,9,8,24,21,60,350),L(wood,17,20,7,29),L(gold,26,11,25,24)])
paint('cracker',[R(red,9,11,23,28),R(gold,9,12,23,14),R(gold,9,24,23,26),L(gold,16,10,20,5),spark(21,5),spark(7,7)])
paint('moon',[O(gold,5,3,27,26),O(ink,12,2,29,19),spark(19,10),spark(25,24)])
paint('child',[O(light,5,6,27,27),O(red,5,3,27,15),R(ice,4,11,28,14),R(ink,10,16,12,19),R(ink,20,16,22,19),A(dark,12,18,20,23,5,175),R(red,8,25,24,28)])
paint('sack',[O(red,5,10,27,29),P(dark,10,3,23,3,18,12,14,12),R(gold,11,10,21,12),spark(15,20)])
paint('thumb',[P(gold,8,13,14,8,15,3,19,3,20,6,18,12,27,12,27,20,23,26,8,26),R(blue,3,12,9,26),R(mint,4,14,6,23),L(light,11,14,16,9)])
paint('path',[P(mint,1,18,10,7,15,13,23,4,31,18,31,29,1,29),P(ice,14,12,18,12,10,18,24,22,19,29,7,29,16,23,6,19)])
paint('scale',[L(gold,16,4,16,27),L(gold,4,8,28,8),R(orange,9,26,23,28)]+[v for x in (7,25) for v in [L(ice,x-5,19,x,8,x+5,19),P(gold,x-5,19,x+5,19,x,24)]])
paint('tea',[A(gold,17,13,29,23,260,90),P(red,4,12,23,12,21,25,8,25),R(gold,4,12,23,14),R(light,5,26,25,27),L(ice,10,10,8,6,11,2),L(ice,17,10,15,6,18,2)])
paint('sled',[L(gold,3,24,24,24,29,19),L(wood,10,16,10,24),L(wood,21,16,21,24),R(red,4,13,25,17),L(ice,2,6,15,6),L(ice,6,9,18,9)])
paint('mitten',[O(red,8,3,24,24),O(red,3,11,12,21),R(red,8,13,24,25),R(ice,7,23,25,28),spark(16,14)])
paint('drum',[R(dark,4,11,28,25),R(gold,4,23,28,26),O(gold,3,7,29,15),O(ice,5,8,27,13),L(wood,7,2,16,11),L(wood,25,2,17,10),L(gold,6,16,11,22,16,16,21,22,26,16)])
paint('brush',[P(wood,11,20,24,2,28,5,15,23),L(gold,10,17,18,22),P(ice,12,19,16,23,11,28,2,29,6,22),P(ink,3,28,7,23,10,27)])
paint('steam',[L(ice,x,26,x-2,19,x+2,11,x,5) for x in (7,16,25)])
