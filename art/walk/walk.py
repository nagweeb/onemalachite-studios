# One unbroken camera move from Henry's own trailer footage: through the arch, over the courtyard, up the stairs, to the doors.
# usage: walk.py <S> <video> <out dir> <count> [i,j,k only these]
import cv2,numpy as np,sys,os
cv2.setNumThreads(4)
S,V,OUT,N=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); only=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(N)
os.makedirs(OUT,exist_ok=True); W,H=1920,1080
z=np.load(S+'/path.npz'); keys=z['k']; T=dict(zip(keys.tolist(),z['T'])); J=z['J']
lz=lambda M:np.log(np.hypot(M[0,0],M[1,0]))
def series(a,b):
    k=[x for x in keys if a<=x<=b]; f=np.arange(a,b+1); v=np.interp(f,k,[lz(T[x]) for x in k])
    g=np.exp(-.5*(np.arange(-9,10)/4)**2); g/=g.sum(); p=np.pad(v,9,mode='reflect',reflect_type='odd'); v=np.convolve(p,g,'valid')
    return f,np.maximum.accumulate(v+np.arange(len(v))*1e-6)
def mat(f):
    k=[x for x in keys if (x<700)==(f<700)]; f=min(max(f,k[0]),k[-1]); i=max(0,min(np.searchsorted(k,f)-1,len(k)-2)); a,b=k[i],k[i+1]; t=(f-a)/(b-a); return T[a]*(1-t)+T[b]*t
fs,ls=series(800,1074); l802=np.interp(802,fs,ls); ls=ls-l802
Q=T[564]@np.linalg.inv(T[420]); A0=np.linalg.inv(Q); MM=J@np.linalg.inv(A0); LJ=lz(MM); p=np.linalg.solve(np.eye(2)-MM[:2,:2],MM[:2,2]); th=np.arctan2(MM[1,0],MM[0,0])
FADE=.15; LT=LJ+ls[-1]
def A(e):
    s,a=np.exp(LJ*e),th*e; R=s*np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]); M=np.eye(3); M[:2,:2]=R; M[:2,2]=p-R@p; return M@A0
cap=cv2.VideoCapture(V); C={}
# the stairs shot opens a little dark while the game's exposure settles: brought level, so the join doesn't flicker
def level(n):
    m=lambda k:cv2.imread(f'{S}/up/f/{k:05d}.png',cv2.IMREAD_REDUCED_COLOR_8)[70:110,60:180].mean((0,1))
    return m(826)/m(n)
_g=np.array([level(n) for n in range(800,826)]); _p=np.pad(_g,((2,2),(0,0)),mode='edge'); GAIN=np.stack([_p[i:i+5].mean(0) for i in range(26)]).astype(np.float32)
def src(n):
    n=int(n)
    if n in C: return C[n]
    u=f'{S}/up/f/{n:05d}.png'; im=cv2.imread(u) if os.path.exists(u) else None
    if im is None: cap.set(cv2.CAP_PROP_POS_FRAMES,n); im=cap.read()[1]; print('plain',n)
    if 800<=n<826: im=np.clip(im.astype(np.float32)*GAIN[n-800],0,255).astype(np.uint8)
    C[n]=im
    for k in list(C):
        if k<n-3 and (k<700)==(n<700): del C[k]
    return im
gray=lambda i:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def mix(a,b,t,w=None,big=False):
    t=float(t)
    if t<.02: return a
    if t>.98: return b
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); 
    if big: d.setFinestScale(2); d.setVariationalRefinementIterations(10)
    ga,gb=gray(a),gray(b); f=d.calc(ga,gb,None); r=d.calc(gb,ga,None)
    if big: f=cv2.GaussianBlur(f,(0,0),12); r=cv2.GaussianBlur(r,(0,0),12)
    x=cv2.remap(a,xx-t*f[...,0],yy-t*f[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); y=cv2.remap(b,xx-(1-t)*r[...,0],yy-(1-t)*r[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    w=t if w is None else w
    return cv2.addWeighted(x,1-w,y,w,0)
def at(f):
    a=int(np.floor(f+1e-6)); t=f-a; return src(a) if t<.02 else mix(src(a),src(a+1),t)

sys.path.insert(0,S); from set3d import Set
fc,lc=series(420,564); lc=lc-lc[0]; st=Set(S,src,lambda f:float(np.interp(f,fc,lc)))
N1,N2=72,116; N3=N-N1-N2   # courtyard shot, 3D set, stairs shot
cz=np.r_[0,np.cumsum(np.load(S+'/cz.npy'))]; cu=cz/cz[-1]   # even forward speed through the courtyard
R=ls[-1]/N3
for i in only:
    if i<N1:
        u=i/N1; o=at(.85*float(np.interp(u,cu,np.linspace(420,564,len(cu))))+.15*(420+144*u))
    elif i<N1+N2:
        e=(i-N1)/N2; k=(i-N1)/1.6; tri=abs((k%48)-24); o=st.frame(e,int(540+tri),int(800+abs((k%16)-8)))
    else: o=at(float(np.interp((i-N1-N2)/(N3-1)*ls[-1],ls,fs)))
    cv2.imwrite(f'{OUT}/t{i}.png',o); os.replace(f'{OUT}/t{i}.png',f'{OUT}/{i:04d}.png')
print('frames ok',len(list(only)))
