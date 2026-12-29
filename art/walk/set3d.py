# The gap between the courtyard shot and the stairs shot: both real frames are projected onto a simple 3D set and a camera moves between them.
import cv2,numpy as np
from scipy.interpolate import RBFInterpolator
W,H=1920,1080
_r=cv2.remap
def remap(i,x,y,*a,**k): return _r(i,x.astype(np.float32),y.astype(np.float32),*a,**k)
def rot(rx,ry,rz):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
ss=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
class Set:
    def __init__(s,S,src,log):
        q=np.load(S+'/pose.npz'); s.F=float(q['F']); s.F2=float(q['F2']); s.r=q['r']; s.t=q['t']; s.J=np.load(S+'/path.npz')['J']; s.src=src; s.log=log
        s.zd,s.zt,s.zb=float(q['z'][1]),float(q['z'][2]),float(q['z'][3]); s.zs=float(q['z'][5]); s.yt,s.yb=.0263,.0868
        s.xL,s.xR=[(( (x+519.3)/1.54)-960)/s.F*s.zb for x in (478,1468)]
        s.sl=(s.xL,s.xR); s.top=[(((x+519.3)/1.54)-960)/s.F*s.zt for x in (540,1400)]
        n=lambda P:np.int32([[(x+519.3)/1.54*8,(y+327.1)/1.54*8] for x,y in P]); s.n=n
        def m(P,b=1.2):
            i=np.zeros((H,W),np.float32); cv2.fillPoly(i,[n(P)],1.,cv2.LINE_AA,3); return cv2.GaussianBlur(i,(0,0),b)
        # flat pieces standing in the courtyard: depth, outline of the solid part, box where its fire burns
        s.cards=[
          dict(z=.90,solid=m([(-600,-400),(372,-400),(366,0),(352,300),(336,560),(322,752),(350,750),(382,790),(378,822),(355,834),(322,850),(300,856),(-600,858)]),fire=None),
          dict(z=.80,solid=m([(1690,-400),(2500,-400),(2500,858),(1690,858)],14),fire=None),
          dict(z=s.zs,solid=m([(360,714),(447,714),(420,756),(422,838),(438,842),(438,852),(368,852),(368,842),(385,838),(387,756)]),fire=(365,640,445,718)),
          dict(z=s.zs,solid=m([(1500,711),(1592,711),(1562,756),(1562,838),(1580,842),(1580,852),(1510,852),(1510,842),(1526,838),(1526,756)]),fire=(1500,630,1596,716)),
          dict(z=.70,solid=m([(2,636),(184,636),(184,662),(128,720),(130,876),(160,880),(160,914),(-60,914),(-60,880),(46,876),(50,720),(4,662)]),fire=(0,520,170,640)),
          dict(z=.70,solid=m([(1832,634),(2060,634),(2060,662),(1980,720),(1980,870),(2040,874),(2040,904),(1856,904),(1856,874),(1892,870),(1888,720),(1834,662)]),fire=(1830,500,2010,638))]
        s.f0=src(564).astype(np.float32); s.plate=s.clean(src(564)); s.near=None
        # small leftovers of the camera match, removed smoothly
        A,B=[],[]
        import re,ast
        txt=open(S+'/pose.py').read(); C=ast.literal_eval(re.search(r'^C=(\{.*?\]\})$',txt,re.S|re.M).group(1)); D=dict(wall=1.,door=s.zd,top=s.zt,bot=s.zb,cat=float(q['z'][4]),br=s.zs)
        for k,v in C.items():
            for a,b in v:
                x,y=(a[0]+519.3)/1.54,(a[1]+327.1)/1.54; P=np.array([(x-960)/s.F,(y-540)/s.F,1.])*D[k]; p=s.proj(P[None],*s.pose(1.))[0][0]; A.append(p); B.append(np.array(b)-p)
        gx,gy=np.meshgrid(np.linspace(-200,W+200,60),np.linspace(-200,H+200,36)); pin=np.array([[-300,-300],[W+300,-300],[-300,H+300],[W+300,H+300]],float)
        r=RBFInterpolator(np.r_[A,pin],np.r_[B,np.zeros((4,2))],kernel='thin_plate_spline',smoothing=3e5)
        d=r(np.c_[gx.ravel(),gy.ravel()]).reshape(36,60,2).astype(np.float32); d=np.clip(d,-22,22)
        s.D=lambda x,y:remap(d,((x+200)/(W+400)*59).astype(np.float32),((y+200)/(H+400)*35).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        print('leftover px max',float(np.abs(d).max()))
    def clean(s,im):
        m=np.zeros((H,W),np.uint8)
        for c in s.cards[2:]:
            m|=(c['solid']>.02).astype(np.uint8)
            x0,y0,x1,y1=c['fire']; m|=s.box(x0-6,y0-26,x1+6,y1)
        m=cv2.dilate(m,np.ones((9,9),np.uint8)); h=cv2.resize(im,(W//2,H//2),interpolation=cv2.INTER_AREA); k=cv2.resize(m,(W//2,H//2),interpolation=cv2.INTER_NEAREST)
        f=cv2.resize(cv2.inpaint(h,k,5,cv2.INPAINT_TELEA),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32); a=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)[...,None]; o=im.astype(np.float32)*(1-a)+f*a
        big=np.zeros((H,W),np.uint8)
        for c in s.cards[4:]: x0,y0,x1,y1=c['fire']; big|=((c['solid']>.02).astype(np.uint8)|s.box(x0-6,y0-26,x1+6,y1))
        big=cv2.dilate(big,np.ones((9,9),np.uint8)); big[int((846+327.1)/1.54):]=0; g=cv2.GaussianBlur(big.astype(np.float32),(0,0),4)[...,None]; up=np.roll(im,215,0).astype(np.float32); return o*(1-g)+up*g
    def box(s,x0,y0,x1,y1):
        i=np.zeros((H,W),np.uint8); a=lambda x,o:int((x+o)/1.54); cv2.rectangle(i,(a(x0,519.3),a(y0,327.1)),(a(x1,519.3),a(y1,327.1)),1,-1); return i
    def pose(s,e):
        F=s.F*(s.F2/s.F)**e; g=np.exp(e*np.log((s.F2/(1-s.t[2]))/s.F)); d=1-F/s.F/g; k=d/s.t[2]; return F,rot(*(s.r*k)),s.t*np.array([k,k,1])*np.array([1,1,0])+np.array([0,0,d])
    def proj(s,P,F,R,t):
        q=(P-t)@R; return np.stack([q[...,0]/q[...,2]*F+960,q[...,1]/q[...,2]*F+540],-1).astype(np.float32),q[...,2]
    def hit(s,o,d):
        # nearest surface of the set along each ray: wall with its doorway, steps, landing, floor
        x,y,z=d[...,0],d[...,1],d[...,2]; T=(1-o[2])/z; big=1e9
        px,py=o[0]+T*x,o[1]+T*y; w=(px>-.0655)&(px<.0605)&(py>-.0985)&(py<.0275); T=np.where(w,(s.zd-o[2])/z,T)
        a=(s.zt-o[2])/z; ya=o[1]+a*y; T=np.where((ya>s.yt),np.minimum(T,a),T)
        n=np.array([0,s.zt-s.zb,s.yb-s.yt]); den=y*n[1]+z*n[2]; b=((s.yb-o[1])*n[1]+(s.zb-o[2])*n[2])/np.where(np.abs(den)<1e-9,1e-9,den)
        zb=o[2]+b*z; xb=o[0]+b*x; u=(zb-s.zb)/(s.zt-s.zb); lo=s.sl[0]+(s.top[0]-s.sl[0])*u; hi=s.sl[1]+(s.top[1]-s.sl[1])*u
        T=np.where((b>0)&(u>=0)&(u<=1)&(xb>lo)&(xb<hi),np.minimum(T,b),T)
        c=(s.yb-o[1])/np.where(y>1e-6,y,1e-6); T=np.where((y>1e-6)&(c>0),np.minimum(T,c),T); return T
    def frame(s,e,fx,fy):
        L=cv2.INTER_LINEAR; Q3=cv2.INTER_CUBIC; RP=cv2.BORDER_REPLICATE
        F,R,t=s.pose(e); xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); d=s.D(xx,yy); k=e**1.5; vx,vy=xx-k*d[...,0],yy-k*d[...,1]
        ray=np.stack([(vx-960)/F,(vy-540)/F,np.ones_like(vx)],-1)@R.T; P=t+s.hit(t,ray)[...,None]*ray
        F2,R2,t2=s.pose(1.); X=s.src(fx).astype(np.float32); Y=s.src(fy).astype(np.float32); Dn=np.exp(.104-s.log(fx)); w=ss((e-.42)/.5)
        def inX(Q): return s.proj(Q,s.F,np.eye(3),np.zeros(3))[0]
        def inY(Q): v=s.proj(Q,F2,R2,t2)[0]; return v+s.D(v[...,0],v[...,1])
        def key(c): return ss((c[...,2]-105)/90)*ss((c[...,2]-c[...,0]-55)/60)
        def at(c): T=(c['z']-t[2])/ray[...,2]; return t+T[...,None]*ray,(T>.02).astype(np.float32)
        def edge(p): return np.minimum(np.minimum(p[...,0],W-p[...,0]),np.minimum(p[...,1],H-p[...,1]))
        a=inX(P); o=remap(s.plate,a[...,0],a[...,1],Q3,borderMode=RP)
        # the stairs shot does not show the stones nearest the camera: carry its floor on towards us by mirroring it
        zz=np.linspace(t2[2]+.02,s.zb,400); yq=inY(np.stack([np.zeros(400),np.full(400,s.yb),zz],-1))[...,1]; zn=float(zz[np.argmax(yq<H-14)]); fl0=P[...,1]>s.yb-2e-4; near=fl0&(P[...,2]<zn)
        Pm=P.copy(); per=min(.13,s.zb-zn); q0=np.mod(zn-P[...,2],2*per); Pm[...,2]=np.where(near,zn+np.where(q0<per,q0,2*per-q0),P[...,2]); p=inY(Pm)
        behind=remap(s.cards[0]['solid'],a[...,0],a[...,1],L)*(P[...,2]>.95)
        fl=ss((P[...,1]-.0862)/.0004); g=1-.66*w*fl*ss((.735-P[...,2])/.03)*ss((a[...,0]-560-380*(1-e))/160+.5); o=o*g[...,None]
        for c in s.cards[:2]:
            Q,ok=at(c); u=inX(Q); al=remap(c['solid'],u[...,0],u[...,1],L,borderMode=RP)*ok; o=o*(1-al[...,None])+remap(s.plate,u[...,0],u[...,1],Q3,borderMode=RP)*al[...,None]
            behind=behind*(1-al); p=np.where((al>.5)[...,None],inY(Q),p)
        m=np.zeros((H,W),np.float32); m[575:912,0:180]=1; m[550:912,1750:1912]=1; m=cv2.GaussianBlur(m,(0,0),5); dbl=remap(m,p[...,0],p[...,1],L)*(1-ss((e-.9)/.1))
        E=edge(p); E=np.where(fl0,np.minimum(np.minimum(p[...,0],W-p[...,0]),p[...,1]),E); v=w*(ss(E/(320*(1-e)+1)) if e<.995 else 1.)*(1-dbl); v=np.maximum(v,behind*ss(E/60)*(1-dbl)); o=o*(1-v[...,None])+remap(Y,p[...,0],p[...,1],Q3,borderMode=RP)*v[...,None]
        for c in s.cards[2:]:
            Q,ok=at(c); u=inX(Q); sol=remap(c['solid'],u[...,0],u[...,1],L)*ok; q=c['z']/(c['z']+Dn-1); box=remap(cv2.GaussianBlur(s.box(*c['fire']).astype(np.float32),(0,0),3),u[...,0],u[...,1],L)*ok
            cx=remap(X,(u[...,0]-960)*q+960,(u[...,1]-540)*q+540,Q3,borderMode=RP); ax=np.maximum(sol,key(cx)*box); h=0.
            if c['z']>.75:
                r=inY(Q); cy=remap(Y,r[...,0],r[...,1],Q3,borderMode=RP); ay=np.maximum(sol,key(cy)*box); h=w*ss(edge(r)/12+.5)
            else: cy,ay=cx,ax
            al=ax*(1-h)+ay*h; col=cx*(ax*(1-h))[...,None]+cy*(ay*h)[...,None]; z=1. if c['z']<.75 else 1-ss((e-.94)/.06)
            o=o*(1-(al*z)[...,None])+col*z if np.isscalar(z) or np.ndim(z)==0 else o
        return np.clip(o,0,255).astype(np.uint8)
