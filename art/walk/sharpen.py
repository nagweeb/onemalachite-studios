# Sharpens the trailer in batches of 60 frames. Finished batches are kept, so it can be stopped and started again.
import subprocess,os,sys,glob,shutil,cv2
S=sys.argv[1]; V=sys.argv[2]; FF=sys.argv[3]; R=sys.argv[4]
W=S+'/up'; OUT=W+'/f'; os.makedirs(OUT,exist_ok=True); N=1573; B=60
order=[b for b in range(0,N,B)]
# the shots the scroll scene needs come first
order.sort(key=lambda b:0 if (780<=b<=1100 or 400<=b<=570) else 1)
for b in order:
    want=range(b,min(b+B,N))
    ok=all(os.path.exists(f'{OUT}/{i:05d}.png') and os.path.getsize(f'{OUT}/{i:05d}.png')>2000 for i in want)
    if ok: continue
    a,u=W+'/a',W+'/u'
    for d in (a,u): shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    subprocess.run([FF,'-v','error','-y','-i',V,'-vf',f"select='between(n,{b},{want[-1]})'",'-fps_mode','passthrough','-start_number',str(b),a+'/%05d.png'],check=True)
    subprocess.run([R+'/realesrgan-ncnn-vulkan.exe','-i',a,'-o',u,'-n','realesr-animevideov3','-s','2','-j','2:1:2'],cwd=R,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    for i in want:
        im=cv2.imread(f'{u}/{i:05d}.png'); im=cv2.resize(im,(1920,1080),interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'{OUT}/t.png',im); os.replace(f'{OUT}/t.png',f'{OUT}/{i:05d}.png')
    print('batch',b,flush=True)
for d in (W+'/a',W+'/u'): shutil.rmtree(d,ignore_errors=True)
print('DONE',len(glob.glob(OUT+'/*.png')))
