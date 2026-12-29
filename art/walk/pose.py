import numpy as np,sys
from scipy.optimize import least_squares
S=sys.argv[1]; J=np.load(S+'/path.npz')['J']; Ji=np.linalg.inv(J)
# group: [(x,y in join picture) , (x,y in stairs shot)]
C={'wall':[((765,140),(762,130)),((1158,140),(1162,130)),((758,592),(748,575)),((1163,592),(1172,575)),((390,160),(378,150)),((450,160),(442,150)),((385,392),(363,383)),((436,394),(415,383)),((1448,100),(1446,105))],
'door':[((825,222),(820,245)),((1098,222),(1102,245)),((958,396),(960,408))],
'top':[((893,592),(884,577)),((1036,592),(1037,577)),((743,592),(722,577)),((1185,592),(1190,577)),((622,592),(578,577)),((1298,592),(1335,577))],
'bot':[((705,850),(563,894)),((885,850),(828,894)),((1055,850),(1092,894)),((1230,850),(1357,894)),((514,848),(298,892)),((478,846),(245,892)),((1420,850),(1620,894))],
'cat':[((545,365),(517,338)),((596,365),(568,338)),((1330,365),(1354,340)),((1380,365),(1406,340))],
'br':[((403,716),(82,692)),((1545,712),(1840,690)),((403,848),(68,888)),((1543,842),(1855,888))]}
g=list(C); A=[];B=[];I=[]
for i,k in enumerate(g):
    for a,b in C[k]: p=Ji@np.array([*a,1.]); A.append(p[:2]/p[2]-[960,540]); B.append(np.array(b)-[960,540]); I.append(i)
A=np.array(A,float);B=np.array(B,float);I=np.array(I)
def rot(rx,ry,rz):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
# world axes = frame 564 camera turned level: pitch p0 is unknown, wall is vertical, so depth is measured level
def unpack(v):
    F=1000*np.exp(v[0]); p0=v[1]; z=np.r_[1.,v[2:7]]; r=v[7:10]; t=v[10:13]; F2=F*np.exp(v[13]); return F,p0,z,r,t,F2
def world(v):
    F,p0,z,r,t,F2=unpack(v); d=np.c_[A/F,np.ones(len(A))]@rot(p0,0,0).T; return d*(z[I]/d[:,2])[:,None]
def res(v,full=False):
    F,p0,z,r,t,F2=unpack(v); P=world(v); q=(P-t)@rot(*r); u=q[:,:2]/q[:,2:]*F2; e=(u-B)
    if full: return e
    W=world(v); fl=np.r_[W[I==3][:,1],W[(I==5)][2:,1]]; return np.r_[e.ravel(),3*v[0],40*v[13],2500*(fl-fl.mean()),40*t[1],20*p0]
best=None
for f in (-.2,.2,.6):
  for p in (-.1,0,.1):
    v0=np.r_[f,p,1.02,.8,.62,.8,.6,p,0,0,0,0,.35,0]; s=least_squares(res,v0,loss='soft_l1',f_scale=6)
    if best is None or s.cost<best.cost: best=s
F,p0,z,r,t,F2=unpack(best.x); print('F %.0f F2 %.0f fov %.0f pitch0 %.1f deg'%(F,F2,2*np.degrees(np.arctan(960/F)),np.degrees(p0))); print('depths',dict(zip(g,z.round(3)))); print('rot deg',np.degrees(r).round(2),'move',t.round(3))
e=np.linalg.norm(res(best.x,True),axis=1)
for i,k in enumerate(g): print(k,e[I==i].round(1))
P=world(best.x)
for k in g: print(k,'world y',P[I==g.index(k),1].round(3))
np.savez(S+'/pose.npz',F=F,F2=F2,p0=p0,z=z,r=r,t=t)
