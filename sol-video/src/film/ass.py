import json
I=json.load(open('o/info.json'));Z={22:'色域绘画',24:'硬边绘画',25:'至上主义',27:'风格派',30:'欧普艺术',31:'极简主义',1:'浪漫主义',2:'野兽派',3:'印象派',4:'点彩派',5:'新艺术',6:'拜占庭',7:'表现主义',8:'文艺复兴',9:'矫饰主义',10:'巴洛克',11:'洛可可',12:'新古典主义',13:'现实主义',14:'拉斐尔前派',15:'象征主义',16:'山水',17:'暗色调主义',18:'哥特',19:'新表现主义',20:'抽象表现主义',21:'非形式艺术',23:'几何抽象',26:'构成主义',28:'包豪斯',29:'达达主义',32:'色调主义',33:'立体主义',34:'超现实主义',35:'后印象派',36:'未来主义',37:'波普艺术',38:'装饰艺术',39:'蒸汽朋克',40:'发条朋克',41:'柴油朋克',42:'原子朋克',43:'射线朋克',44:'赛博朋克',45:'生物朋克',46:'月光朋克',47:'太阳朋克',49:'照相写实主义',50:'光色主义'}
import re
E={int(a):b for a,b in re.findall(r"^ ?(\d+):\{n:'([^']*)'",open('r/sol.js').read(),re.M)};E.update({3:'Impressionism',**{22:'Color Field',24:'Hard-edge',25:'Suprematism',27:'De Stijl',30:'Op Art',31:'Minimalism'},16:'Shan Shui',28:'Bauhaus'})
f=lambda t:f"{int(t//3600)}:{int(t//60%60):02d}:{t%60:05.2f}"
o="""[Script Info]
PlayResX: 1920
PlayResY: 1080
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Italic,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV
Style: E,Liberation Serif,46,&H10FFFFFF,&H60000000,&H70000000,0,1,1,1.4,1.6,1,64,64,84
Style: Z,WenQuanYi Zen Hei,25,&H18FFFFFF,&H60000000,&H70000000,0,0,1,1.2,1.4,1,66,64,50
[Events]
Format: Layer,Start,End,Style,Text
"""
PRE=6.2
P=[PRE]+[x+PRE for x in I['p']]+[I['d']+PRE]
for k,n in enumerate(I['n']):
    a=P[k]+(.9 if k==0 else .12);b=min(P[k+1]-.45,a+3.4)
    for st,x in(('E',f'{n}  {E[n]}'),('Z',Z[n])):o+=f"Dialogue: 0,{f(a)},{f(b)},{st},{{\\fad(300,220)}}{x}\n"
open('o/cap.ass','w').write(o);print(len(E),set(I['n'])-set(Z))
