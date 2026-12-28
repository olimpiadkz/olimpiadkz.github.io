# 02-суреттен қарияны қиып алу және терісін 03-суретке сәйкестендіру: python3 cutout.py <сурет> <шығу.png>
import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB').resize((2688,1512),Image.LANCZOS)
x=np.asarray(im).astype(float);r,g,b=x[...,0],x[...,1],x[...,2]
blur=lambda a,s:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(s)))/255.
al=1-np.clip((g-np.maximum(r,b)-22)/70,0,1);al=blur(np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(3)))/255.,1)
edge=np.asarray(Image.fromarray(((al<.98)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)))>0
g=np.where(edge,np.minimum(g,(r+b)/2),np.minimum(g,np.maximum(r,b)+6))
H,W=r.shape;yy=np.arange(H)[:,None]/H;xx=np.arange(W)[None]/W
box=((yy>.16)&(yy<.275)&(xx>.445)&(xx<.555))|((yy>.575)&(yy<.72)&((xx<.412)|(xx>.588)))
L=.3*r+.59*g+.11*b;m=blur(np.clip((r-b-9)/20,0,1)*box*(L<205),5);L=.3*r+.59*g+.11*b
r,g,b=[c*(1-m)+np.clip(L*k+a,0,255)*m for c,k,a in((r,.86,22),(g,.94,24),(b,1.0,34))]
I=Image.fromarray(np.dstack([r,g,b,al*255]).clip(0,255).astype('uint8'))
I.crop(I.getchannel('A').point(lambda v:255*(v>40)).getbbox()).save(sys.argv[2])
