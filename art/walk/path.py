import cv2,numpy as np,sys
S=sys.argv[2]; c=cv2.VideoCapture(sys.argv[1]); G={}; n=0
while n<=1076:
    ok,f=c.read()
    if 420<=n<=566 or 800<=n<=1076: G[n]=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)
    n+=1
sm=lambda M:np.vstack([M,[0,0,1]])
def box(h,w):
    m=np.zeros((h,w),np.uint8); m[int(.08*h):int(.56*h),int(.36*w):int(.64*w)]=255; return m
eq=cv2.createCLAHE(4,(8,8))
def step(a,b):
    a,b=eq.apply(G[a]),eq.apply(G[b])
    p=cv2.goodFeaturesToTrack(a,700,.005,7,mask=box(*a.shape))
    q,s,_=cv2.calcOpticalFlowPyrLK(a,b,p,None,winSize=(31,31)); r,s2,_=cv2.calcOpticalFlowPyrLK(b,a,q,None,winSize=(31,31))
    k=(s[:,0]==1)&(np.linalg.norm((r-p)[:,0],axis=1)<.4)
    M,i=cv2.estimateAffinePartial2D(p[k],q[k],ransacReprojThreshold=.8,maxIters=5000); return sm(M),int(i.sum())
P={}
for a,b in ((420,564),(800,1074)):
    T=np.eye(3); P[a]=T; low=999
    for i in range(a,b-0,4):
        j=min(i+4,b); 
        if j==i: break
        M,k=step(i,j); low=min(low,k); T=M@T; P[j]=T
    z=np.hypot(T[0,0],T[1,0]); print(a,b,'zoom %.3f log %.3f min inliers %d'%(z,np.log(z),low))
# join: 564 -> 802
s=cv2.SIFT_create(6000); A,B=eq.apply(G[564]),eq.apply(G[802]); m=np.zeros(A.shape,np.uint8); m[150:640,480:1440]=255
ka,da=s.detectAndCompute(A,m); kb,db=s.detectAndCompute(B,None)
g=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.75*y.distance]
a=np.float32([ka[x.queryIdx].pt for x in g]); b=np.float32([kb[x.trainIdx].pt for x in g])
M,i=cv2.estimateAffinePartial2D(a,b,ransacReprojThreshold=5,maxIters=20000); z=np.hypot(M[0,0],M[1,0]); print('join matches',len(g),'inliers',int(i.sum()),'zoom %.3f rot %.3f deg'%(z,np.degrees(np.arctan2(M[1,0],M[0,0]))),M.round(3).tolist())
np.savez(S+'/path.npz',k=np.array(sorted(P)),T=np.array([P[k] for k in sorted(P)]),J=sm(M))
cv2.imwrite(S+'/tr/join.png',cv2.addWeighted(cv2.warpAffine(G[564],M,(1920,1080)),.5,G[802],.5,0))
