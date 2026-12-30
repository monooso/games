from read import *
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
Y,X=np.mgrid[-215:216,-235:586]
def sample(f):
 a=np.hstack([np.fromfile(f+i+".bin","<f4").reshape(1000,1000) for i in ("","2")])
 return map_coordinates(a,[277.33+.02026*X+.9997*Y,743.45+.9995*X-.02026*Y],order=1)
D=sample('dtm')
S=sample('dsm')
H=S-D
G=gaussian_filter(D,1.8)
def val(a,x,y):return a[round(y)+215,round(x)+235]
if __name__=='__main__':
 import matplotlib.pyplot as plt
 fig,ax=plt.subplots(figsize=(16,9));ax.imshow(H,extent=(-235.5,585.5,215.5,-215.5),vmin=0,vmax=12);ax.contour(X,Y,G,levels=np.arange(0,100,.5),colors='white',linewidths=.4,alpha=.7)
 for i,t,p in ways:
  if 'building' in t or 'highway' in t:ax.plot(*zip(*p),color='red' if 'building' in t else 'w',lw=1)
 ax.set_xlim(-138,65);ax.set_ylim(40,-73);ax.set_xticks(range(-130,66,10));ax.set_yticks(range(-70,40,10));ax.grid(alpha=.2);plt.tight_layout();plt.savefig('plan.jpg',dpi=90)
 for p in [[-39,-21],[-26,-11],[0,-6],[-6,8],[-54,-12],[-94,-6],[30,-19],[35,-51],[-42,-39],[-9,-8],[-19,3]]:print(p,val(G,*p))
