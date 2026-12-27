"""The opening film for OneMalachite Studios. Liquid malachite gathers, rises and stands up as ONE, with the stone as its O. The word lifts, the stone cracks and breaks, and its pieces fly down and build MALACHITE under it, while a new stone fills the O.
   blender -b -P film.py -- <out dir> <wide|mid> <first:last:step or 1,2,3> <samples> <width>       30 a second
   Frames 0 to 269 are the film, 270 to 509 a loop of the finished name, in which only the pool and the light move. wide is 7:3, for screens on their side, mid is 1:1.1, for upright ones.
   The liquid is shaped in code (moving height fields and distance fields), it is not a fluid simulation. The scene grew out of the liquid metal film of Fairmore, by the same maker."""
import bpy, bmesh, sys, json, math, os, random
import numpy as np, openvdb
from mathutils import Matrix, Vector, Euler, Quaternion
OUT,KIND,FR,SPP,W,*MORE=sys.argv[sys.argv.index('--')+1:]; LIP='lip' in MORE;  OUT=os.path.abspath(OUT); W=int(W); MID=KIND=='mid'; H=round(W*(1.1 if MID else 3/7)/2)*2; HERE=os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='HIP'; pr.get_devices()
for d in pr.devices: d.use=d.type=='HIP' and 'RX' in d.name
cy=sc.cycles; cy.device='GPU'; cy.samples=int(SPP); cy.use_denoising=True; cy.max_bounces=6; cy.glossy_bounces=5; cy.seed=1; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.adaptive_min_samples=6; cy.denoising_use_gpu=True
sc.render.use_persistent_data=True; sc.view_settings.view_transform='Standard'; sc.render.resolution_x,sc.render.resolution_y=W,H; sc.render.image_settings.file_format='PNG'

def ease(t,a,b):
    x=min(1,max(0,(t-a)/(b-a))); return x*x*(3-2*x)
def out(t,a,b):
    x=min(1,max(0,(t-a)/(b-a))); return 1-(1-x)**3
def settle(t,a,b):
    x=min(1,max(0,(t-a)/(b-a))); return 1+2.5*(x-1)**3+1.5*(x-1)**2
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)

FILM=270; LOOP=240      # pictures in the film and in the loop
LIFT=3.55; BREAK=4.35   # seconds: when ONE leaves the pool, and when the stone breaks
# ---------- materials
def mat(name,color,metal=0,rough=.5,emit=None,power=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    for k,v in {'Base Color':(*color,1),'Metallic':metal,'Roughness':rough,'Coat Weight':coat}.items(): p.inputs[k].default_value=v
    if emit: p.inputs['Emission Color'].default_value=(*emit,1); p.inputs['Emission Strength'].default_value=power
    return m
def knob(m,name,v): m.node_tree.nodes['Principled BSDF'].inputs[name].default_value=v

KX,KC,KL=.35,1.50,1.95   # how far a point lies behind the hardening front: about 0 at the upper left, 1 at the lower right
GREEN=(.020,.34,.115)
LIQ=mat('liquid',GREEN,1,.06); DROP=mat('drop',GREEN,1,.055)
def mathnode(n,l,op,a,b=None,c=None):
    q=n.new('ShaderNodeMath'); q.operation=op
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if isinstance(v,(int,float)): q.inputs[i].default_value=v
        else: l.new(v,q.inputs[i])
    return q.outputs[0]
def front_mix(m,solid):
    """The liquid letters give way to the solid ones along one uneven front. Below and beside the letters the liquid stays."""
    n=m.node_tree.nodes; l=m.node_tree.links; o=n['Material Output']; was=o.inputs[0].links[0].from_socket; M=lambda *a:mathnode(n,l,*a)
    g=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],sp.inputs[0]); tx=n.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value=3.1; tx.inputs['Detail'].default_value=3; l.new(g.outputs['Position'],tx.inputs[0])
    pos=M('ADD',M('MULTIPLY',M('ADD',M('SUBTRACT',M('MULTIPLY',sp.outputs[0],KX),sp.outputs[2]),KC),1/KL),M('MULTIPLY_ADD',tx.outputs[0],.22,-.11)); v=n.new('ShaderNodeValue'); v.outputs[0].default_value=3 if solid else -1
    gone=M('GREATER_THAN',v.outputs[0],pos)
    if not solid: gone=M('MULTIPLY',gone,M('GREATER_THAN',M('ADD',sp.outputs[2],M('MULTIPLY_ADD',tx.outputs[0],.10,-.05)),.135))
    t=n.new('ShaderNodeBsdfTransparent'); mx=n.new('ShaderNodeMixShader'); l.new(gone,mx.inputs[0]); l.new((t if solid else n['Principled BSDF']).outputs[0] if not solid else t.outputs[0],mx.inputs[1]); l.new(was if solid else t.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o.inputs[0]); return v.outputs[0]
def malachite(name,scale=1.0,rough=.14,lift_=1.0,calm=0):
    """Banded green stone, drawn from the coordinates a piece had when it was whole, so a piece keeps its own bands wherever it goes."""
    m=mat(name,(0,.1,.05),0,rough,coat=1); n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']; M=lambda *a:mathnode(n,l,*a); p.inputs['Coat Roughness'].default_value=.04; p.inputs['Specular IOR Level'].default_value=.6
    at=n.new('ShaderNodeAttribute'); at.attribute_name='rest'
    w1=n.new('ShaderNodeTexNoise'); w1.inputs['Scale'].default_value=2.3*scale; w1.inputs['Detail'].default_value=2; l.new(at.outputs['Vector'],w1.inputs[0])
    sc_=n.new('ShaderNodeVectorMath'); sc_.operation='MULTIPLY_ADD'; sc_.inputs[1].default_value=(.42/scale,)*3; l.new(w1.outputs['Color'],sc_.inputs[0]); l.new(at.outputs['Vector'],sc_.inputs[2])
    vo=n.new('ShaderNodeTexVoronoi'); vo.feature='SMOOTH_F1'; vo.inputs['Scale'].default_value=2.6*scale; vo.inputs['Smoothness'].default_value=.35; l.new(sc_.outputs[0],vo.inputs[0])
    fine=n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value=13*scale; fine.inputs['Detail'].default_value=5; l.new(at.outputs['Vector'],fine.inputs[0])
    d=M('MULTIPLY_ADD',fine.outputs[0],.055,vo.outputs['Distance']); band=M('FRACT',M('MULTIPLY',d,6.5)); thin=M('MULTIPLY_ADD',M('SINE',M('MULTIPLY',d,150)),.5,.5)
    cr=n.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.0010,.018,.010,1); e[1].position=1; e[1].color=(.0010,.022,.012,1)
    for q,c in ((.18,(.002,.060,.030)),(.38,(.003,.18,.062)),(.55,(.020,.50,.175)),(.63,(.085,.74,.33)),(.70,(.008,.29,.105)),(.88,(.003,.075,.036))): k=e.new(q); k.color=(*(min(1,v*lift_+(lift_-1)*w_) for v,w_ in zip(c,(.004,.055,.022))),1)
    l.new(band,cr.inputs[0]); ca=n.new('ShaderNodeMix'); ca.data_type='RGBA'; ca.inputs[0].default_value=calm; l.new(cr.outputs[0],ca.inputs[6]); ca.inputs[7].default_value=(.010,.300,.115,1); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.42*(1-calm); l.new(ca.outputs[2],mx.inputs[6]); cc=n.new('ShaderNodeCombineColor'); [l.new(thin,cc.inputs[i]) for i in range(3)]; l.new(cc.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],p.inputs['Base Color']); l.new(mx.outputs[2],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.10; return m
def brushed(name,color,rough):
    m=mat(name,color,1,rough); n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']; at=n.new('ShaderNodeAttribute'); at.attribute_name='rest'; tx=n.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value=16; tx.inputs['Detail'].default_value=6; l.new(at.outputs['Vector'],tx.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.16; b.inputs['Distance'].default_value=.006; l.new(tx.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value=rough-.02; mr.inputs[4].default_value=rough+.06; l.new(tx.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],p.inputs['Roughness']); return m
SAX,SAZ=.375-.064,.490-.064   # half axes of the stone, seen from the front
def his_stone(name):
    """The stone of his own logo, laid on by the coordinates each piece had when the stone was whole."""
    m=mat(name,(0,.1,.05),0,.16,coat=1); n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']; p.inputs['Coat Roughness'].default_value=.05; at=n.new('ShaderNodeAttribute'); at.attribute_name='rest'; sp=n.new('ShaderNodeSeparateXYZ'); l.new(at.outputs['Vector'],sp.inputs[0]); co=n.new('ShaderNodeCombineXYZ'); M=lambda *a:mathnode(n,l,*a)
    l.new(M('MULTIPLY_ADD',sp.outputs[0],.5/SAX,.5),co.inputs[0]); l.new(M('MULTIPLY_ADD',sp.outputs[2],.5/SAZ,.5),co.inputs[1]); im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.join(HERE,'source/stone.png'),check_existing=True); im.extension='EXTEND'; im.interpolation='Cubic'; l.new(co.outputs[0],im.inputs[0]); l.new(im.outputs[0],p.inputs['Base Color']); l.new(im.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.45; return m
STONE=his_stone('stone'); INLAY=malachite('inlay',1.35,.18,1.9,.66); knob(INLAY,'Emission Strength',.55); HEART=his_stone('heart')
GOLD=brushed('gold',(.66,.86,.74),.19); GOLD2=brushed('gold rim',(.78,.92,.82),.15); DARK=mat('dark',(.010,.030,.020),.6,.35); LIGHT=mat('light',(0,0,0),0,.5,(1,.62,.16),0); BREAKFACE=malachite('inside',2.2,.12,1.3)


# ---------- shapes
def obj(name,data,m):
    o=bpy.data.objects.new(name,data); sc.collection.objects.link(o)
    if m: data.materials.append(m)
    return o
def rest(me,off=(0,0,0)):
    a=me.attributes.new('rest','FLOAT_VECTOR','POINT'); co=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); a.data.foreach_set('vector',(co.reshape(-1,3)+np.array(off,np.float32)).ravel())
FONT=bpy.data.fonts.load(os.path.join(HERE,'fonts/cinzel-700.woff'))
def contours(text):
    """Letters as lists of outlines, one list per letter, from left to right, in the font's own spacing."""
    c=bpy.data.curves.new('t','FONT'); c.body=text; c.font=FONT; o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='CURVE'); o=bpy.context.object; polys=[]
    from mathutils.geometry import interpolate_bezier
    for s in o.data.splines:
        b=s.bezier_points; pts=[]
        for i in range(len(b)):
            p,q=b[i],b[(i+1)%len(b)]; straight=(p.handle_right-p.co).cross(q.co-p.co).length<1e-6 and (q.handle_left-q.co).cross(q.co-p.co).length<1e-6
            pts+=[tuple(p.co[:2])] if straight else [tuple(v[:2]) for v in interpolate_bezier(p.co,p.handle_right,q.handle_left,q.co,9)[:-1]]
        clean=[v for i,v in enumerate(pts) if math.dist(v,pts[i-1])>1e-5]; polys.append(clean)
    bpy.data.objects.remove(o); box_=lambda p:(min(x for x,_ in p),max(x for x,_ in p),min(y for _,y in p),max(y for _,y in p)); outer=[]; inner=[]
    for p in polys:
        a=box_(p); (inner if any(q is not p and box_(q)[0]<a[0] and box_(q)[1]>a[1] and box_(q)[2]<a[2] and box_(q)[3]>a[3] for q in polys) else outer).append(p)
    outer.sort(key=lambda p:box_(p)[0]); return [[p]+[q for q in inner if box_(p)[0]<box_(q)[0] and box_(p)[1]>box_(q)[1]] for p in outer]
def span(ls): v=np.concatenate([np.array(p) for l_ in ls for p in l_]); return v.min(0),v.max(0)
def moved(l_,k,dx,dz): return [[(x*k+dx,y*k+dz) for x,y in p] for p in l_]
CAP=.92; RX,RZ=.375,.490; BZ=.060          # height of ONE, half axes of the O, width of its gold ring
Z1=.05                                     # ONE stands in the pool
NE=contours('NE'); (n0,n1)=span([NE[0]]); (e0,e1)=span([NE[1]]); k1=CAP/(n1[1]-n0[1]); wN,wE=(n1[0]-n0[0])*k1,(e1[0]-e0[0])*k1; g1,g2=.085,.105; WIDTH=2*RX+g1+wN+g2+wE; X0=-WIDTH/2
OX,OZ=X0+RX,Z1+CAP/2
def ell(a,b,n_=96): return [(OX+a*math.cos(2*math.pi*i/n_),OZ+b*math.sin(2*math.pi*i/n_)) for i in range(n_)]
L_N=moved(NE[0],k1,X0+2*RX+g1-n0[0]*k1,Z1-n0[1]*k1); L_E=moved(NE[1],k1,X0+2*RX+g1+wN+g2-e0[0]*k1,Z1-e0[1]*k1); L_O=[ell(RX,RZ),ell(RX-BZ,RZ-BZ)]
MAL=contours('MALACHITE'); (m0,m1)=span(MAL); k2=WIDTH/(m1[0]-m0[0]); (h0,h1)=span([MAL[5]]); CAP2=(h1[1]-h0[1])*k2; Z2=.155; MAL=[moved(l_,k2,-WIDTH/2-m0[0]*k2,Z2-h0[1]*k2) for l_ in MAL]
UPBY=Z2+CAP2+.115-Z1                       # how far ONE rises to make room
print('LAYOUT',WIDTH,CAP2,UPBY,Z1+UPBY+CAP,flush=True)
def slab(name,polys,y0,y1,m,bevel,inset=0,res=3):
    """An upright plate with the outlines `polys` between depth y0 (front) and y1, as a mesh in world place."""
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'
    for poly in polys:
        s=c.splines.new('POLY'); s.points.add(len(poly)-1); s.use_cyclic_u=True
        for p,(x,z) in zip(s.points,poly): p.co=(x,z,0,1)
    c.offset=-bevel-inset; c.extrude=max(.0005,(y1-y0)/2-bevel); c.bevel_depth=bevel; c.bevel_resolution=res
    o=bpy.data.objects.new(name,c); sc.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    me.transform(Matrix.Translation((0,(y0+y1)/2,0))@Matrix.Rotation(math.pi/2,4,'X')); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(m); return me
def bake(name,me):
    rest(me); return obj(name,me,None)
def group(name,items):
    e=bpy.data.objects.new(name,None); sc.collection.objects.link(e)
    for o in items: o.parent=e
    return e
# ---------- ONE: the ring of the O with its small gold blocks, the stone, and two gold letters with a stone inlay left out, so the O leads
def ring(name,a,b,r,m,y=0,seg=160,blocks=0):
    bm=bmesh.new(); rows=[]
    for i in range(seg):
        t=2*math.pi*i/seg; c=Vector((a*math.cos(t),0,b*math.sin(t))); nrm=Vector((math.cos(t)/a,0,math.sin(t)/b)).normalized(); f=1 if not blocks else 1-.13*max(0,1-abs(((i*blocks/seg)%1)-.5)*14 if True else 0)
        rows.append([bm.verts.new(Vector((OX,y,OZ))+c+nrm*(r[0]*f*math.cos(q))+Vector((0,1,0))*(r[1]*f*math.sin(q))) for q in [2*math.pi*j/20 for j in range(20)]])
    for i in range(seg):
        for j in range(20): bm.faces.new((rows[i][j],rows[(i+1)%seg][j],rows[(i+1)%seg][(j+1)%20],rows[i][(j+1)%20])).smooth=True
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); return bake(name,me)
band=ring('band',RX-BZ/2,RZ-BZ/2,(.028,.078),GOLD,0,56*12,56); lip1=ring('lip1',RX-.004,RZ-.004,(.012,.060),GOLD2); lip2=ring('lip2',RX-BZ+.002,RZ-BZ+.002,(.010,.070),GOLD2)
letN=bake('N',slab('N',L_N,-.09,.09,GOLD,.020)); letE=bake('E',slab('E',L_E,-.09,.09,GOLD,.020))
SA=(RX-BZ-.004,.125,RZ-BZ-.004)            # half axes of the stone
def ellipsoid(name,k,m,u=96,v=64):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=1); [setattr(f_,'smooth',True) for f_ in bm.faces]
    for q in bm.verts: q.co=Vector((q.co.x*SA[0]*k,q.co.y*SA[1]*k,q.co.z*SA[2]*k))
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); rest(me); o=obj(name,me,None); o.location=(OX,0,OZ); return o
whole=ellipsoid('stone',1,STONE); heart=ellipsoid('heart',1,HEART); glow=ellipsoid('glow',.90,LIGHT)
backing=bake('backing',slab('backing',[ell(RX-BZ,RZ-BZ)],.06,.075,DARK,.003))
one=group('one',[band,lip1,lip2,letN,letE,whole,heart,glow,backing])
SOLID=[front_mix(m_,True) for m_ in (GOLD,GOLD2,DARK,STONE)]; HARD=front_mix(LIQ,False)

# ---------- MALACHITE: gold letters with a face of stone. Each one exists whole, and in pieces
rnd=random.Random(7)
def letter_mesh(polys):
    a=slab('b',polys,-.058,.05,GOLD3,.006,-.0075,2); b=slab('f',polys,-.066,-.05,INLAY,.003,.0012,2); bm=bmesh.new(); bm.from_mesh(a); k=len(bm.faces); bm.from_mesh(b); bm.faces.ensure_lookup_table()
    for i,f_ in enumerate(bm.faces): f_.material_index=0 if i<k else 1
    me=bpy.data.meshes.new('letter'); bm.to_mesh(me); bm.free(); me.materials.append(GOLD3); me.materials.append(INLAY); me.materials.append(BREAKFACE); return me
GOLD3=brushed('gold edge',(.78,.92,.82),.17)
def cells(me,seeds,flat):
    """Cuts a mesh into one piece per seed (its Voronoi cells). `flat` cuts straight through from the front."""
    out_=[]
    for i,a in enumerate(seeds):
        bm=bmesh.new(); bm.from_mesh(me); near_=sorted((q for j,q in enumerate(seeds) if j!=i),key=lambda q:(q-a).length)[:22]
        for q in near_:
            no=q-a
            if flat: no=Vector((no.x,0,no.z))
            r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],dist=1e-6,plane_co=(a+q)/2,plane_no=no.normalized(),clear_outer=True)
            edges=[e for e in bm.edges if e.is_boundary]
            if edges:
                new=bmesh.ops.holes_fill(bm,edges=edges,sides=0)['faces']
                for f_ in new: f_.material_index=2 if flat else 1; f_.smooth=False
            if not bm.verts: break
        if len(bm.faces)<4: bm.free(); continue
        c=sum((v.co for v in bm.verts),Vector())/len(bm.verts); m=bpy.data.meshes.new('piece'); bm.to_mesh(m); bm.free(); rest(m); m.transform(Matrix.Translation(-c))
        for q in me.materials: m.materials.append(q)
        out_.append((m,c))
    return out_
letters=[]; pieces=[]
for i,polys in enumerate(MAL):
    me=letter_mesh(polys); (a0,a1)=span([polys]); seeds=[]
    n_=6 if i==6 else 9
    while len(seeds)<n_:       # seeds inside the letter's box, kept apart
        q=Vector((rnd.uniform(a0[0],a1[0]),0,rnd.uniform(a0[1],a1[1])))
        if all((q-w).length>.055 for w in seeds): seeds.append(q)
    for m,c in cells(me,seeds,True): pieces.append((i,obj('p',m,None),c))
    letters.append(bake('letter',me))
sm_=whole.data.copy(); sm_.materials.clear(); sm_.materials.append(STONE2:=his_stone('shard')); sm_.materials.append(BREAKFACE); seeds=[]
while len(seeds)<len(pieces):
    q=Vector([rnd.uniform(-1,1) for _ in range(3)])
    if q.length<1 and q.y<.55: q=Vector((q.x*SA[0],q.y*SA[1],q.z*SA[2])); seeds.append(q) if all((q-w).length>.045 for w in seeds) else None
sm_.attributes.remove(sm_.attributes['rest']); shards=[(obj('shard',m,None),c) for m,c in cells(sm_,seeds,False)]
print('PIECES',len(pieces),len(shards),flush=True)
# each shard of the stone is paired with a piece of a letter. The stone empties from the bottom, so its lowest pieces make the first letters
order=sorted(range(len(pieces)),key=lambda i:pieces[i][2].x); so=sorted(range(len(shards)),key=lambda i:shards[i][1].z+.10*rnd.random()); FLY=[]
for a,i in enumerate(order):
    li,po,home=pieces[i]; sh,c=shards[so[min(a*len(shards)//len(order),len(shards)-1)]]; own=a==0 or sh is not FLY[-1]['sh']
    start=Vector((OX,0,OZ+UPBY))+c; d=Vector((c.x/SA[0]*.8,-.7-.6*rnd.random(),c.z/SA[2]*.5-.25)); d=d.normalized()*(.07+.11*rnd.random()); ax_=Vector([rnd.uniform(-1,1) for _ in range(3)]).normalized()
    FLY.append(dict(li=li,po=po,sh=sh,own=own,home=home,start=start,d=d,ax=ax_,spin=rnd.uniform(1.6,3.4)*rnd.choice((-1,1)),t0=BREAK+.03+.080*li+.10*rnd.random()+.012*home.z,long=.66+.10*rnd.random(),bow=Vector((rnd.uniform(-.06,.06),-.20-.22*rnd.random(),.05*rnd.random()))))
END=5.924321885705098; late=END-max(f['t0']+f['long'] for f in FLY)
for f in FLY: f['long']+=late   # the last piece always lands at END, which the light and the loop are timed to
LANDS=[max(f['t0']+f['long'] for f in FLY if f['li']==i) for i in range(9)]; LAST=max(LANDS); print('LAST',LAST,flush=True)
def flight(s):
    for f in FLY:
        t_=s-BREAK; po,sh=f['po'],f['sh']; there=s>=LANDS[f['li']]+.03
        if t_<0 or there: po.hide_render=True; sh.hide_render=True if there else sh.hide_render; 
        if t_<0:       # still a stone, with cracks that open
            crack=ease(s,3.98,BREAK)**1.4; sh.hide_render=s<3.98
            sh.matrix_basis=Matrix.Translation(Vector((OX,0,OZ))+lift(s)+(f['start']-Vector((OX,0,OZ+UPBY)))*(1+.075*crack)); continue
        if there: continue
        w=ease(s,f['t0'],f['t0']+f['long']); b=1-math.exp(-t_*5.2); p=f['start']+f['d']*b+Vector((0,0,-.30*t_*t_)); h=f['home']; fall=1-(1-w)**1.7; run=w**1.25   # it falls first and then runs along the line of the name
        p=Vector((p.x+(h.x-p.x)*run,p.y+(h.y-p.y)*w,p.z+(h.z-p.z)*fall))+f['bow']*math.sin(math.pi*w); R=Matrix.Rotation(f['spin']*(b*.45+.25*t_)*(1-w)**1.3,4,f['ax'])
        g=ease(w,.05,.55); po.hide_render=g<.02; sh.hide_render=not f['own'] or g>.98; po.matrix_basis=Matrix.Translation(p)@R@Matrix.Scale(max(g,.01),4); sh.matrix_basis=Matrix.Translation(p)@R@Matrix.Scale(max(1-g,.01),4)
def lift(s): return Vector((0,0,UPBY*(ease(s,LIFT,LIFT+.80)+.010*math.sin(max(0,s-LIFT-.8)*7)*math.exp(-max(0,s-LIFT-.8)*3)*(s>LIFT+.8))))

# ---------- the liquid: one distance field for the pool, the droplets, the peaks and the rising letter, so everything that touches flows together
VX=.0095; ax=np.arange(-1.95,1.95,VX,dtype=np.float32); ay=np.arange(-1.12,1.12,VX,dtype=np.float32); az=np.arange(-.03,2.04,VX,dtype=np.float32); VS=np.array([ax[1]-ax[0],ay[1]-ay[0],az[1]-az[0]],np.float32)
Xg=ax[:,None,None]; Yg=ay[None,:,None]; Zg=az[None,None,:]; gx,gy=np.meshgrid(ax,ay,indexing='ij')
xx,zz=np.meshgrid(ax,az,indexing='ij')
def soften(a,n):
    for _ in range(3):
        for axis in (0,1):
            pad=[(n+(i==axis)*0,n) if i==axis else (0,0) for i in range(2)]; c_=np.cumsum(np.pad(a,pad,mode='edge'),axis,dtype=np.float64); c_=np.insert(c_,0,0,axis); a=((np.take(c_,range(2*n+1,c_.shape[axis]),axis)-np.take(c_,range(0,c_.shape[axis]-2*n-1),axis))/(2*n+1)).astype(np.float32)
    return a
def smin(a,b,k): k=k*1.5; h_=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h_*h_*h_*k/6   # smooth to the second order, or reflections crease
def box(x0,x1,y0,y1,z0,z1):
    s=[]
    for a_,lo,hi in ((ax,x0,x1),(ay,y0,y1),(az,z0,z1)): i0,i1=np.searchsorted(a_,(lo,hi)); s.append(slice(int(i0),max(int(i1),int(i0)+1)))
    return tuple(s)
def near(cx,cyy,cz,r): return box(cx-r,cx+r,cyy-r,cyy+r,cz-r,cz+r)
def join(f,s,d,k): f[s]=smin(f[s],d.astype(np.float32),k)
def turn(s,k,phase=0): return math.sin(2*math.pi*k*s/8+phase)   # everything that never stops comes back to where it was after 8 seconds, so the loop has no seam

# The outline of the pool, as soft blobs (x, y, half width, half depth, weight) in four states: at the start, drawn together by the magnet, under the finished letter, at rest. One side is heavier than the other in all of them.
POOL=[np.array(q,float) for q in (
 [(.46,.00,.52,.36,1.0),(-.18,.10,.42,.27,.90),(-.66,-.03,.32,.20,.80),(.94,-.20,.24,.18,.62),(.16,-.36,.30,.16,.55),(-1.02,.16,.20,.13,.62),(.74,.36,.26,.17,.50),(-.42,.36,.22,.13,.42),(-.42,-.33,.18,.11,.40)],
 [(.40,.00,.50,.34,1.0),(-.14,.07,.44,.28,.95),(-.58,-.01,.34,.23,.85),(.80,-.14,.26,.19,.60),(.13,-.29,.30,.17,.50),(-.84,.10,.20,.14,.55),(.62,.28,.27,.18,.45),(-.36,.28,.24,.15,.38),(-.36,-.27,.20,.12,.36)],
 [(.56,.02,.50,.31,1.0),(-.12,.05,.48,.27,.90),(-.72,.02,.40,.28,.95),(1.10,-.13,.27,.16,.74),(.22,-.33,.40,.14,.55),(-1.22,.13,.24,.12,.66),(.80,.31,.36,.14,.46),(-.46,.31,.32,.13,.42),(-.66,-.32,.30,.12,.52)],
 [(.56,.02,.48,.28,1.0),(-.12,.04,.48,.24,.88),(-.72,.01,.38,.25,.95),(1.06,-.11,.24,.14,.70),(.26,-.27,.38,.13,.52),(-1.16,.08,.22,.11,.62),(.74,.25,.36,.13,.42),(-.44,.25,.32,.12,.40),(-.62,-.25,.28,.11,.48)])]
# x, y, size, when it sets off, when it lands: a few heavy ones, some small ones, none alike
drops=[(1.56,-.44,.170,-.95,.42),(-1.52,-.20,.120,-.60,.66),(1.42,.46,.075,-.40,.80),(-.86,-.72,.085,-.35,.92),(.62,-.86,.055,-.10,1.02),(-1.30,.56,.045,.0,1.12)]
loose=[(-1.06,-.44,.026,.10),(.98,-.55,.030,.16),(-.30,-.62,.020,.07),(.34,.60,.024,.12),(1.26,-.02,.021,.08)]   # tiny ones that tremble, lift off the floor and are drawn in
def landing(x,y): m=math.hypot(x/1.0,y/.44); return x/m*.94,y/m*.94
EV=[(*landing(x,y),min(.050,.30*r),t1) for x,y,r,t0,t1 in drops]           # rings: x, y, height, second
EV+=[(.45,0,.030,2.75),(.80,0,.026,2.85),(-.72,0,.032,2.95),(OX,0,.034,4.05),(X0+2*RX+g1+.1,0,.024,4.12),(1.1,0,.024,4.20)]   # the letters stand, then leave the pool
EV+=[(MAL[i][0][0][0],-.10,.011,LANDS[i]) for i in range(9)]        # the pieces arrive just above it
CALM=[(-1.0,-.05,.0065,1.2),(.98,-.08,.0075,4.1),(.1,-.12,.0045,6.0)]     # small rings in the loop: x, y, height, second of the loop
def rings(s,ph):
    z=np.zeros_like(gx)
    def ring(x,y,h,a,life):
        rr=np.sqrt((gx-x)**2+((gy-y)*1.2)**2); front_=.85*a; return h*math.exp(-a/life)*(min(1,a/.10))*np.cos((rr-front_)*19)*np.exp(-((rr-front_*.86)/(.13+.16*a))**2)
    for x,y,h,t0 in EV:
        a=s-t0
        if 0<a<2.2: z+=ring(x,y,h,a,.50)*(1-float(ease(s,8.3,8.9)))
    if ph is not None:
        for x,y,h,t0 in CALM:
            a=ph*8-t0
            if 0<a<2: z+=ring(x,y,h*1.4,a,.65)*(1-float(ease(a,1.5,2)))
    return z
def footprint(s):
    e1,e2,e3=ease(s,.70,1.45),ease(s,1.9,3.1),ease(s,3.7,4.9); q=POOL[0]+(POOL[1]-POOL[0])*e1; q=q+(POOL[2]-q)*e2; q=q+(POOL[3]-q)*e3; live=1-.62*e3
    F=np.full_like(gx,-.44); sx=gx+.030*np.sin(gy*7+1.3+.5*turn(s,2)); sy=gy+.022*np.sin(gx*5.3+.7+.6*turn(s,1,1))
    for i,(x,y,rx,ry,a) in enumerate(q):
        x+=.030*live*turn(s,2+i%2,i*1.9); y+=.018*live*turn(s,1+i%3,i*2.3); a*=1+.07*live*turn(s,2+i%3,i)
        F+=a*np.exp(-((sx-x)/rx)**2-((sy-y)/ry)**2)
    for x,y,r,t0,t1 in drops:   # the edge reaches out for what is coming
        k=ease(s,t1-.42,t1-.05)*(1-ease(s,t1+.06,t1+.50))
        if k>0: hx,hy=landing(x,y); F+=.75*k*np.exp(-((gx-hx*1.03)**2+(gy-hy*1.03)**2)/(.09+.5*r)**2)
        w=s-t1                  # and swells where it took it in
        if 0<w<1.0: hx,hy=landing(x,y); F+=2.2*r*math.exp(-w/.30)*math.sin(min(w*9,math.pi*3))*np.exp(-((gx-hx*.95)**2+(gy-hy*.95)**2)/.05)
    Fx,Fy=np.gradient(F,VS[0],VS[1]); d=np.clip(-F/np.sqrt(Fx*Fx+Fy*Fy+.10*F*F+.02),-1,1)
    # that is exact at the edge but wrinkles further in, so away from it the true distance takes over
    q=F[::3,::3]>0; hx_,hy_=gx[::3,0],gy[0,::3]; far=lambda m:np.sqrt(np.min((hx_[:,None]-hx_[None,:])[:,:,None]**2+np.min(np.where(m,0,99)[:,None,:]+((hy_[:,None]-hy_[None,:])**2)[None],2)[None],1))
    e=soften((far(~q)*-1+far(q)).astype(np.float32),3); ux=np.clip((ax-hx_[0])/(3*VS[0]),0,len(hx_)-1.001); uy=np.clip((ay-hy_[0])/(3*VS[1]),0,len(hy_)-1.001); i,j=ux.astype(int),uy.astype(int); fx,fy=(ux-i)[:,None],(uy-j)[None]
    e=(e[i][:,j]*(1-fy)+e[i][:,j+1]*fy)*(1-fx)+(e[i+1][:,j]*(1-fy)+e[i+1][:,j+1]*fy)*fx; w=smooth((np.abs(e)-.02)/.07); return soften((d*(1-w)+e*w).astype(np.float32),2)
MAG=lambda s:ease(s,.80,1.55)*(1-ease(s,2.35,3.0))
small=[(-1.02,.02,0.29,.150),(-.74,.03,0.42,.190),(-.40,-.04,0.24,.140),(-.10,.02,0.34,.165),(.22,-.03,0.49,.200),(.50,.04,0.27,.140),(.78,.0,0.39,.180),(1.04,-.03,0.23,.130),(-.90,.14,0.12,.085),(.36,.15,0.14,.090),(.92,.14,0.11,.080),(-.25,-.14,0.10,.080)]
def poly_dist(polys,xx,zz):
    best=np.full(xx.shape,9e9,np.float32); inside=np.zeros(xx.shape,bool)
    for poly in polys:
        p=np.array(poly,np.float32); q=np.roll(p,-1,0)
        for (x0,z0),(x1,z1) in zip(p,q):
            ex,ez=x1-x0,z1-z0; L=ex*ex+ez*ez
            if L<1e-12: continue
            u=np.clip(((xx-x0)*ex+(zz-z0)*ez)/L,0,1); best=np.minimum(best,(xx-x0-u*ex)**2+(zz-z0-u*ez)**2)
            if z0!=z1: cr=((z0>zz)!=(z1>zz)); inside^=cr&(xx<(x1-x0)*(zz-z0)/(z1-z0)+x0)
    d=np.sqrt(best); return np.where(inside,-d,d).astype(np.float32)
RISE=[(poly_dist(p,xx,zz),*(lambda v:(v[0][0],v[1][0]))(span([p])),t0) for p,t0 in ((L_O,1.42),(L_N,1.60),(L_E,1.76))]
FEET=[(OX,.0),(X0+2*RX+g1+.09,.0),(X0+2*RX+g1+wN-.06,.0),(X0+2*RX+g1+wN+g2+.12,.0),(X0+2*RX+g1+wN+g2+wE-.12,.0)]
def strand(M,o,b,d,L,rb,rt,pw,s,ph_,flow,k,bend=0,scale=.88):
    """A tapering cord from b along d. M is the field of its stroke, o where that field starts."""
    b=np.array(b,float); d=np.array(d,float); d/=np.linalg.norm(d); e=b+d*L; m=rb+.16+abs(bend)*L; s_=box(min(b[0],e[0])-m,max(b[0],e[0])+m,min(b[1],e[1])-m,max(b[1],e[1])+m,min(b[2],e[2])-m,max(b[2],e[2])+m)
    s_=(slice(max(s_[0].start,o),min(s_[0].stop,o+M.shape[0])),s_[1],s_[2]); px,py,pz=Xg[s_[0]]-b[0],Yg[:,s_[1]]-b[1],Zg[:,:,s_[2]]-b[2]
    h=np.clip((px*d[0]+py*d[1]+pz*d[2])/max(L,.02),0,1); r=rt+(rb-rt)*(1-h)**pw
    if flow: r=r*(1+.13*flow*np.sin(h*L*8.5-s*13+ph_)*(1-.4*h))
    sway=.030*flow*np.sin(h*L*4.2-s*5+ph_*1.7); cv=bend*L*h*h
    dd=(np.sqrt((px-h*L*d[0]-sway*d[2]-cv)**2+(py-h*L*d[1]-.6*sway)**2+(pz-h*L*d[2]+sway*d[0])**2)-r)*scale
    t_=(slice(s_[0].start-o,s_[0].stop-o),s_[1],s_[2]); M[t_]=smin(M[t_],dd.astype(np.float32),k)
def liquid_at(s,ph):
    mag=MAG(s); e2=ease(s,1.9,3.1); rest_=ease(s,3.7,4.9); stand=ease(s,2.0,3.0); d2=footprint(s)
    inside=smooth(-d2/.34); full=smooth(-d2/.60)
    # --- the pool: a rounded lip wider than its foot, like mercury, slow swells under the skin, rings from everything that happened
    swell=.020*np.sin(gx*2.1+gy*1.7-2*math.pi*2*s/8)+.011*np.sin(gx*3.7-gy*3.1+2*math.pi*3*s/8+1)+.003*np.sin(gx*6.3+gy*4.4-2*math.pi*5*s/8+2)
    z=swell*(1-.62*rest_)+rings(s,ph)
    if mag>0: z=z+mag*.008*np.maximum(0,np.sin(gx*21+3*np.sin(gy*5)+s*3)*np.sin(gy*24+2*np.sin(gx*6)-s*2))**2*full   # the skin starts to stipple
    fold=1-np.abs(np.sin(gx*2.6+1.1*np.sin(gy*4+.8*turn(s,2))+.7*turn(s,1))); busy=stand*(1-.55*rest_); z=z+busy*(.060*fold**2.2-.012)*(.35+.65*smooth((np.abs(gx)-.2)/.8))
    T=.185+.012*ease(s,.2,1.0)-.075*e2-.030*rest_; heavy=.040*(1-e2)*np.exp(-((gx-.45)**2/.30+gy**2/.10))
    dome=mag*(.17*np.exp(-(gx/.70)**2-(gy/.24)**2)+.09*np.exp(-((np.abs(gx)-.70)/.22)**2-(gy/.20)**2))
    top=T+inside*z+full*.045*(1-e2)+heavy*full+dome*full; top=top*(1-e2*(.50+.12*np.sin(gx*3.3+gy*5+1.0*turn(s,1)))*(1-smooth(-d2/.24))); R=.080-.034*e2-.010*rest_; half=np.maximum(top,.02)*.5; Rm=np.minimum(half,R); foot=.014
    lip=.20-.07*e2; qe=((d2+lip)/lip*Rm)[:,:,None]; qz=np.abs(Zg-half[:,:,None]+foot)-(half-Rm)[:,:,None]
    f=(np.sqrt(np.maximum(qe,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qe,qz),0)-Rm[:,:,None]).astype(np.float32); f=np.maximum(f,-.4)
    # --- droplets: drawn in slowly, then faster. The two reach for each other, a neck forms, thickens and is swallowed
    for i,(x,y,r,t0,t1) in enumerate(drops):
        if s>=t1+.10: continue
        k=min(1,max(0,(s-t0)/(t1-t0)))**2.6; hx,hy=landing(x,y); x_,y_=x+(hx*.93-x)*k,y+(hy*.93-y)*k; near_=ease(s,t1-.35,t1); st=1+.55*near_*(1-.4*ease(s,t1,t1+.1)); n_=math.hypot(x-hx,y-hy); ca,sa=(x-hx)/n_,(y-hy)/n_
        r_=r*(1-.5*ease(s,t1-.02,t1+.10)); tr=.05*math.sin(s*21+i*2)*(.06/r)**.5; q=near(x_,y_,r_*.7,r_*3.4); u=(Xg[q[0]]-x_)*ca+(Yg[:,q[1]]-y_)*sa; v=-(Xg[q[0]]-x_)*sa+(Yg[:,q[1]]-y_)*ca
        lob=1-.30*near_*np.clip(-u/(r_*1.6),-1,1); flat=.70-.9*max(0,r-.06)+tr
        join(f,q,(np.sqrt((u/st/(1+tr))**2+(v*lob/(1-.5*tr))**2+((Zg[:,:,q[2]]-r_*flat*.90)/flat)**2)-r_)*.80,.05+.55*r)
    for i,(x,y,r,h) in enumerate(loose):
        if s>1.75: break
        up=ease(s,.95+.03*i,1.40+.03*i); go=ease(s,1.30+.03*i,1.74)**1.6; x_=x*(1-.55*go)+.006*math.sin(s*31+i); y_=y*(1-.75*go)+.006*math.sin(s*27+2*i); zc=r*.8+h*up+.22*go; st=1+.35*up; r=r*(1-.6*go); q=near(x_,y_,zc,r*3.2)
        join(f,q,np.sqrt((Xg[q[0]]-x_)**2+(Yg[:,q[1]]-y_)**2+((Zg[:,:,q[2]]-zc)/st)**2)-r,.03)
    base=T-.05
    # --- what the splashes leave behind: a few beads that stay beside the pool
    if s>3.7:
        for i,(x,y,r) in enumerate(LEFTOVER):
            g=ease(s,3.72+.09*i,3.98+.09*i); r_=r*g
            if g>.05: q=near(x,y,r_*.7,r_*3); join(f,q,np.sqrt((Xg[q[0]]-x)**2+(Yg[:,q[1]]-y)**2+((Zg[:,:,q[2]]-r_*.70)/.80)**2)-r_,.03)
    # --- peaks that stay peaks and are drawn into the feet of the letter
    if 1.0<s<2.9:
        for i,(x,y,L,r) in enumerate(small):
            g=ease(s,1.20+.04*(i%5),1.75+.04*(i%5)); out_=ease(s,1.85+.05*(i%4),2.70); a=g*(1-out_)
            if a>.02: tx=x; strand(f,0,(x+(tx-x)*out_,y*(1-.6*out_),base+.04),(.25*x+.05*turn(s,6,i),.5*y,1),L*a*(1+.22*math.sin(s*7.4-x*2.4)),r*(.6+.4*a),.014,1.35,s,i,0,.13)
    # --- the letters. Each one grows up out of the pool behind a front that is drawn out into points, fat and restless at first, and then tightens from the foot up into its exact form
    if 1.3<s<3.85:
        for flat,x0,x1,t0 in RISE:
            g=ease(s,t0,t0+1.10)
            if g<=0: continue
            o0,o1=np.searchsorted(ax,(x0-.30,x1+.30)); xs=Xg[o0:o1]; h_=.10+1.36*g; pull=.34; tight=ease(s,t0+.75,t0+1.45)
            tall=h_+(.13*np.sin(xs*17+x0*5+s*3.1)+.08*np.sin(xs*31-s*4.3))*(1-ease(s,t0+.7,t0+1.1)); k_=smooth((Zg-tall+pull)/pull)
            a_=flat[o0:o1,None,:]+.105*k_-.030*(1-tight)-.012+.012*(1-tight)*np.sin(Zg*12-s*11+xs*6)*np.cos(Yg*7+s*4); b_=np.abs(Yg)-(.10+.012*(1-tight))+.085*k_; q=.075*(1-tight)+.022
            a_=a_+q; b_=b_+q; E=np.sqrt(np.maximum(a_,0)**2+np.maximum(b_,0)**2)+np.minimum(np.maximum(a_,b_),0)-q; E=np.maximum(E,(Zg-tall)*.7)
            flare=.070*(1-ease(s,3.0,3.5))*np.exp(-np.maximum(Zg-.05,0)/.09); w=(slice(o0,o1),slice(None),slice(None)); f[w]=smin(f[w],np.minimum(E-flare,.4).astype(np.float32),.085-.045*tight)
        g=ease(s,2.42,3.0)        # the O fills with what will be the stone
        if g>.02:
            q=box(OX-SA[0]-.1,OX+SA[0]+.1,-.30,.30,OZ-SA[2]-.1,OZ+SA[2]+.1); zc=OZ-SA[2]*(1-g)*.8; k_=np.sqrt(((Xg[q[0]]-OX)/SA[0])**2+(Yg[:,q[1]]/(SA[1]+.012))**2+((Zg[:,:,q[2]]-zc)/SA[2])**2); join(f,q,(k_-g)*.125,.035)
    # --- ONE pulls threads out of the pool as it leaves. They thin and let go
    if LIFT-.1<s<LIFT+.62:
        up=lift(s).z; u=ease(s,LIFT-.1,LIFT+.62)
        for i,(x,y) in enumerate(FEET):
            q=ease(s,LIFT-.1,LIFT+.05)*(1-ease(s,LIFT+.30+.05*(i%3),LIFT+.55+.03*(i%3))); L_=(up+Z1-.03+(.02 if i else -.03))*(1 if q>.4 else q/.4)
            if q>.03 and L_>.02: strand(f,0,(x,y,.04),(0,0,1),L_,.115*q+.01,.030*q,2.2,s,i,.3,.07,0,.6)
    f[0]=f[-1]=1; f[:,0]=f[:,-1]=1; f[:,:,-1]=1
    gr=openvdb.FloatGrid(1.0); gr.copyFromArray(np.minimum(f,1).astype(np.float32)); p,q=gr.convertToQuads(0.0)
    old=ame[0]; m=bpy.data.meshes.new('skin'); ame[0]=m
    if len(p):
        p=p*VS+np.array([ax[0],ay[0],az[0]],np.float32); q=q[:,::-1]
        # the grid leaves faint steps on thin rims: a few passes that smooth without shrinking (Taubin)
        a_=q.ravel(); b_=np.roll(q,-1,1).ravel(); c_=np.maximum(np.bincount(a_,minlength=len(p)),1)[:,None]; p=p.astype(np.float64)
        for l_ in (.5,-.52)*4: p=p+l_*(np.stack([np.bincount(a_,p[b_,k],len(p)) for k in range(3)],1)/c_-p)
        m.vertices.add(len(p)); m.vertices.foreach_set('co',p.astype(np.float32).ravel()); m.loops.add(q.size); m.loops.foreach_set('vertex_index',q.astype(np.int32).ravel()); m.polygons.add(len(q)); m.polygons.foreach_set('loop_start',np.arange(len(q))*4); m.polygons.foreach_set('use_smooth',np.ones(len(q),bool)); m.update(calc_edges=True)
    m.materials.append(LIQ); skin.data=m; bpy.data.meshes.remove(old)
    # --- light that comes out from under it, and lies on the floor round its edge
    under=(.30+.16*ease(s,.0,.9)+.62*mag-.10*stand)*(1+.06*turn(s,3)+.04*turn(s,5,1)); under*=1-.30*rest_; dd=np.maximum(d2[::2,::2],0); g_=(np.exp(-dd/.040)*.34+np.exp(-dd/.20)*.085)*(.55+.45*np.sin(gx[::2,::2]*1.9+1.1*turn(s,1)))*under; GLOWK=1.0; glow_at.data.foreach_set('value',g_.astype(np.float32).ravel()); gme.update()
LEFTOVER=[(-1.47,-.20,.038),(1.50,-.24,.046),(1.36,-.44,.022),(-1.30,-.40,.020),(1.68,.06,.018)]
ame=[bpy.data.meshes.new('skin')]; skin=obj('skin',ame[0],LIQ)
sm=skin.modifiers.new('s','SMOOTH'); sm.factor=.5; sm.iterations=6
gX,gY=gx[::2,::2],gy[::2,::2]; NX,NY=gX.shape; gme=bpy.data.meshes.new('glow'); wi=np.arange(NX*NY).reshape(NX,NY); wq=np.stack([wi[:-1,:-1],wi[1:,:-1],wi[1:,1:],wi[:-1,1:]],-1).reshape(-1,4)
gme.vertices.add(NX*NY); gme.vertices.foreach_set('co',np.stack([gX,gY,np.full_like(gX,.0015)],-1).astype(np.float32).ravel()); gme.loops.add(wq.size); gme.loops.foreach_set('vertex_index',wq.astype(np.int32).ravel()); gme.polygons.add(len(wq)); gme.polygons.foreach_set('loop_start',np.arange(len(wq))*4); glow_at=gme.attributes.new('glow','FLOAT','POINT'); gme.update(calc_edges=True); glow_at=gme.attributes['glow']
UNDER=bpy.data.materials.new('under'); UNDER.use_nodes=True; n=UNDER.node_tree.nodes; l=UNDER.node_tree.links; n.clear(); at_=n.new('ShaderNodeAttribute'); at_.attribute_name='glow'; e_=n.new('ShaderNodeEmission'); e_.inputs[0].default_value=(.012,1,.25,1); l.new(at_.outputs['Fac'],e_.inputs[1]); tr_=n.new('ShaderNodeBsdfTransparent'); ad=n.new('ShaderNodeAddShader'); l.new(e_.outputs[0],ad.inputs[0]); l.new(tr_.outputs[0],ad.inputs[1]); o_=n.new('ShaderNodeOutputMaterial'); l.new(ad.outputs[0],o_.inputs[0]); under_=obj('under',gme,UNDER)


# drops that fall back from the feet of ONE while it rises: x, size, when it lets go, how long it falls
RUNS=[(OX+.03,.036,LIFT+.42,.34),(X0+2*RX+g1+.09,.026,LIFT+.55,.36),(X0+2*RX+g1+wN+g2+.2,.030,LIFT+.66,.38)]
def bead(r,m):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r)
    for v in bm.verts:   # a tear: round below, drawn out above
        if v.co.z>0: k=v.co.z/r; v.co.z*=2.6; v.co.x*=1-.45*k; v.co.y*=1-.45*k
    for f_ in bm.faces: f_.smooth=True
    me=bpy.data.meshes.new('bead'); bm.to_mesh(me); bm.free(); return obj('bead',me,m)
runs=[bead(q[1],DROP) for q in RUNS]
def runs_at(s):
    for o,(x,r,t0,n_) in zip(runs,RUNS):
        u=(s-t0)/n_; o.hide_render=not 0<u<1.0
        if not o.hide_render: z_=lift(t0).z+Z1; k=min(1,u*6); o.location=(x,0,max(.03,z_*(1-u**1.9))); o.scale=(k,k,k*(.8+.9*min(1,u*1.4)))

# ---------- the room
fl=bpy.data.meshes.new('floor'); fl.from_pydata([(-40,-20,0),(40,-20,0),(40,60,0),(-40,60,0)],[],[(0,1,2,3)]); FL=mat('floor',(.008,.0115,.010),0,.20,coat=.35); obj('floor',fl,FL)
# far away the floor turns into the dark of the page, so there is no horizon
n=FL.node_tree.nodes; l=FL.node_tree.links; g=n.new('ShaderNodeNewGeometry'); ln=n.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; mr=n.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; mr.inputs[1].default_value=.9; mr.inputs[2].default_value=3.6; mr.inputs[3].default_value=.56
e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(.0014,.0024,.0020,1); mx=n.new('ShaderNodeMixShader'); l.new(g.outputs['Position'],ln.inputs[0]); l.new(ln.outputs['Value'],mr.inputs[0]); l.new(mr.outputs[0],mx.inputs[0]); l.new(n['Principled BSDF'].outputs[0],mx.inputs[1]); l.new(e.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0])
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0012,.0020,.0017,1)
lamps=[]
def area(loc,to,sx,sy,p,col=(1,.985,.965)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=p; l.color=col; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; lamps.append((l,p)); return o
area((0,1.0,5.6),(0,.1,0),6.0,2.0,330).visible_glossy=False; area((-5.2,-1.4,2.6),(0,0,.8),1.0,4.6,250); area((5.2,-.4,2.8),(0,0,.8),.8,4.4,210); area((-2.4,-8.4,4.2),(.2,0,.8),4.2,2.2,210); area((3.6,-8,1.2),(0,0,.8),.5,3.2,40)
rim=area((0,4.6,1.0),(0,0,.3),5.2,.045,20,(.06,1,.42)); RIM=rim.data; RIM.shape='ELLIPSE'
only=bpy.data.collections.new('liquid only'); only.objects.link(skin); rim.light_linking.receiver_collection=only   # a thin blue line in the liquid, not on the floor
def card(at,to,w_,h_,power,bands):
    """A graded reflector: soft bright bands that only reflections can see. This is what makes the liquid read as metal and not as black glass."""
    me_=bpy.data.meshes.new('card'); me_.from_pydata([(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0)],[],[(0,1,2,3)]); m=bpy.data.materials.new('card'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    tc=n.new('ShaderNodeTexCoord'); sp_=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],sp_.inputs[0]); tot=None
    for ax_,c0,wd,a_ in bands:
        d=n.new('ShaderNodeMath'); d.operation='SUBTRACT'; d.inputs[1].default_value=c0; l.new(sp_.outputs[ax_],d.inputs[0]); q=n.new('ShaderNodeMath'); q.operation='POWER'; q.inputs[1].default_value=2; ab_=n.new('ShaderNodeMath'); ab_.operation='ABSOLUTE'; l.new(d.outputs[0],ab_.inputs[0]); l.new(ab_.outputs[0],q.inputs[0]); g_=n.new('ShaderNodeMath'); g_.operation='MULTIPLY'; g_.inputs[1].default_value=-1/(wd*wd); l.new(q.outputs[0],g_.inputs[0]); e_=n.new('ShaderNodeMath'); e_.operation='EXPONENT'; l.new(g_.outputs[0],e_.inputs[0]); m_=n.new('ShaderNodeMath'); m_.operation='MULTIPLY'; m_.inputs[1].default_value=a_; l.new(e_.outputs[0],m_.inputs[0])
        if tot: s_=n.new('ShaderNodeMath'); l.new(tot.outputs[0],s_.inputs[0]); l.new(m_.outputs[0],s_.inputs[1]); tot=s_
        else: tot=m_
    # fades out toward its own edge
    for ax_ in (0,1):
        ab_=n.new('ShaderNodeMath'); ab_.operation='ABSOLUTE'; l.new(sp_.outputs[ax_],ab_.inputs[0]); mr=n.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs[1].default_value=.28; mr.inputs[2].default_value=.5; mr.inputs[3].default_value=1; mr.inputs[4].default_value=0; l.new(ab_.outputs[0],mr.inputs[0]); s_=n.new('ShaderNodeMath'); s_.operation='MULTIPLY'; l.new(tot.outputs[0],s_.inputs[0]); l.new(mr.outputs[0],s_.inputs[1]); tot=s_
    pw=n.new('ShaderNodeMath'); pw.operation='MULTIPLY'; pw.inputs[1].default_value=power; l.new(tot.outputs[0],pw.inputs[0]); e_=n.new('ShaderNodeEmission'); e_.inputs[0].default_value=(1,.955,.88,1); l.new(pw.outputs[0],e_.inputs[1]); o_=n.new('ShaderNodeOutputMaterial'); l.new(e_.outputs[0],o_.inputs[0])
    o=obj('card',me_,m); o.location=at; o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler(); o.scale=(w_,h_,1); o.visible_camera=False; o.visible_diffuse=False; o.visible_shadow=False; return pw,power
CARDS=[card((0,1.2,5.4),(0,.1,0),11,6,1.9,[(1,.10,.16,1),(1,-.22,.07,.30)]),card((0,-9.5,2.6),(0,0,.9),17,9,1,[(0,-.17,.075,.62),(0,.02,.05,.16),(0,.20,.045,.42),(1,.22,.10,.30)]),card((0,8,3.6),(0,0,.3),16,6,.24,[(1,.0,.20,1)]),card((-7,0,2.4),(0,0,.8),9,6,.6,[(0,.0,.16,1)]),card((7,0,2.4),(0,0,.8),9,6,.5,[(0,.0,.16,1)])]

cam=bpy.data.cameras.new('c'); C=bpy.data.objects.new('c',cam); sc.collection.objects.link(C); sc.camera=C; cam.sensor_fit='HORIZONTAL'
FRAME=.80*21/16*(.6 if MID else 1); cam.lens=36/FRAME
def camera_at(s):
    a1=ease(s,.9,2.9); a2=ease(s,LIFT-.1,4.9); push=ease(s,-1.2,1.4); hit=ease(s,BREAK-.15,BREAK+.35)*(1-ease(s,4.9,6.2))
    r=5.1-.30*push+.90*a1+1.35*a2-.45*hit; z=1.95-.16*push-.65*a1-.05*a2; lz=.22+.33*a1+.20*a2; up=-.035-.020*a1-.004*a2
    if MID: r=6.3-.2*push+.1*a1+.15*a2-.35*hit; up=-.02-.05*a1
    a=math.radians(-13+4*ease(s,0,2)+9*ease(s,1.4,6.0)); look=Vector((.05*(1-a1),0,lz)); C.location=(look.x+r*math.sin(a),-r*math.cos(a),z); C.rotation_euler=(look-C.location).to_track_quat('-Z','Y').to_euler(); cam.shift_y=up
# ---------- the beam of his logo: a green light that comes down behind the stone, and the haze it lights up
def air(name,y,w_,h_,build):
    me_=bpy.data.meshes.new(name); me_.from_pydata([(-w_,y,.0),(w_,y,.0),(w_,y,h_),(-w_,y,h_)],[],[(0,1,2,3)]); m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); M=lambda *a:mathnode(n,l,*a)
    g=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],sp.inputs[0]); k=n.new('ShaderNodeValue'); k.outputs[0].default_value=0; v,col=build(n,l,M,sp.outputs[0],sp.outputs[2],g.outputs['Position'],k)
    e=n.new('ShaderNodeEmission'); l.new(v,e.inputs[1]); (l.new(col,e.inputs[0]) if not isinstance(col,tuple) else setattr(e.inputs[0],'default_value',(*col,1))); tr=n.new('ShaderNodeBsdfTransparent'); ad=n.new('ShaderNodeAddShader'); l.new(e.outputs[0],ad.inputs[0]); l.new(tr.outputs[0],ad.inputs[1]); o_=n.new('ShaderNodeOutputMaterial'); l.new(ad.outputs[0],o_.inputs[0]); o=obj(name,me_,m); o.visible_shadow=False; o.visible_diffuse=False; return k.outputs[0]
def gauss(M,x,w_): return M('EXPONENT',M('MULTIPLY',M('MULTIPLY',x,x),-1/(w_*w_)))
def beam_(n,l,M,x,z,P_,k):
    # seen from above, its wide glow would end in a hard line on the floor, so at first the glow thins out before it gets there
    global SINK
    sink=n.new('ShaderNodeValue'); SINK=sink.outputs[0]; SINK.default_value=0
    def foot(up_): r=n.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHERSTEP'; r.inputs[1].default_value=0; r.inputs[2].default_value=up_; l.new(z,r.inputs[0]); return M('ADD',1,M('MULTIPLY',SINK,M('SUBTRACT',r.outputs[0],1)))
    d=M('SUBTRACT',x,OX); part=lambda w_,a_,up_: M('MULTIPLY',M('MULTIPLY',gauss(M,d,w_),a_),foot(up_))
    return M('MULTIPLY',k.outputs[0],M('ADD',M("MULTIPLY",gauss(M,d,.022),.20),M('ADD',part(.13,.15,.55),part(.40,.055,1.0)))),(.025,1,.30)
def haze_(n,l,M,x,z,P_,k):
    tx=n.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value=.55; tx.inputs['Detail'].default_value=6; tx.inputs['Distortion'].default_value=.6; mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.7,1,1.7); l.new(P_,mp.inputs[0]); l.new(mp.outputs[0],tx.inputs[0]); c=n.new('ShaderNodeMapRange'); c.interpolation_type='SMOOTHSTEP'; c.inputs[1].default_value=.44; c.inputs[2].default_value=.74; l.new(tx.outputs[0],c.inputs[0])
    d=M('SUBTRACT',x,OX); low=gauss(M,z,1.3); fz=n.new('ShaderNodeMapRange'); fz.interpolation_type='SMOOTHERSTEP'; fz.inputs[1].default_value=.0; fz.inputs[2].default_value=2.3; l.new(z,fz.inputs[0]); return M('MULTIPLY',M('MULTIPLY',k.outputs[0],fz.outputs[0]),M('ADD',M('MULTIPLY',c.outputs[0],M('ADD',M('MULTIPLY',gauss(M,d,2.2),.085),M('MULTIPLY',gauss(M,d,5.5),.022))),M('MULTIPLY',low,M('MULTIPLY',gauss(M,d,2.6),.045)))),(.035,.85,.30)
def world_():   # castle, staves, moon and ruins from his banner, far behind
    W_=8.4 if MID else 12.2; im=bpy.data.images.load(os.path.join(HERE,'source/sides.png')); H_=W_*im.size[1]/im.size[0]; y=6.0; b=.0
    me_=bpy.data.meshes.new('world'); me_.from_pydata([(-W_/2,y,b),(W_/2,y,b),(W_/2,y,b+H_),(-W_/2,y,b+H_)],[],[(0,1,2,3)]); uv=me_.uv_layers.new(); [setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]; m=bpy.data.materials.new('world'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    tx=n.new('ShaderNodeTexImage'); tx.image=im; tx.interpolation='Cubic'; e=n.new('ShaderNodeEmission'); l.new(tx.outputs[0],e.inputs[0]); tr=n.new('ShaderNodeBsdfTransparent'); ad=n.new('ShaderNodeAddShader'); l.new(e.outputs[0],ad.inputs[0]); l.new(tr.outputs[0],ad.inputs[1]); o_=n.new('ShaderNodeOutputMaterial'); l.new(ad.outputs[0],o_.inputs[0]); o=obj('world',me_,m); o.visible_diffuse=False; return e.inputs[1]
WORLD=world_()
BEAM=air('beam',.75,5,8,beam_); HAZE=air('haze',5.0,14,9,haze_)
FLASH=bpy.data.lights.new('flash','POINT'); FLASH.color=(1,.70,.28); FLASH.shadow_soft_size=.12; FLASH.energy=0; fo=bpy.data.objects.new('flash',FLASH); sc.collection.objects.link(fo); fo.visible_camera=False
def show(o,on): o.hide_render=not on
def emblem_at(s,ph):
    """ph runs from 0 to 1 through the loop; nothing may differ between its ends"""
    p_=ph or 0; wave=math.sin(2*math.pi*p_); fr_=-.30+1.65*ease(s,3.02,3.58)
    for v in SOLID: v.default_value=fr_ if s<3.7 else 3
    HARD.default_value=fr_ if 3.0<s<3.9 else -1
    for o in (band,lip1,lip2,letN,letE,backing): show(o,s>3.0)
    one.location=lift(s); show(whole,3.0<s<3.98); flight(s)
    for i,o in enumerate(letters): show(o,s>=LANDS[i]+.03)
    # light between the pieces, then in the empty ring, then in the new stone, which grows from the middle
    crack=ease(s,3.98,BREAK); left=1-ease(s,BREAK+.1,BREAK+1.1); show(glow,3.98<=s<BREAK+.10); knob(LIGHT,'Emission Strength',5*crack**1.5)
    grow=.40+.60*ease(s,BREAK+.55,LAST+.10); show(heart,s>=BREAK+.02); heart.scale=(grow,)*3; hot=1-ease(s,BREAK+.5,LAST+.45); k=1+.10*wave+.05*math.sin(6*math.pi*p_)
    knob(HEART,'Emission Strength',.45*k+1.0*hot); knob(BREAKFACE,'Emission Strength',.16*(1-ease(s,LAST-.6,LAST)))
    # it strikes the pool first, thins while the letters stand up, flares when the stone breaks and stays as a quiet light behind the new one
    BEAM.default_value=(1.5*ease(s,.15,.55)*(1-.72*ease(s,1.2,2.2))+1.0*crack*(1 if s<BREAK else math.exp(-(s-BREAK)*1.6))+.16*ease(s,LAST,LAST+.8))*(1+.05*wave+.03*math.sin(6*math.pi*p_)); HAZE.default_value=.25+.35*ease(s,.15,1.0)+.35*crack*(1 if s<BREAK else math.exp(-(s-BREAK)*1.4))
    SINK.default_value=1-ease(s,1.9,2.6)
    WORLD.default_value=1.15*(.30+.70*ease(s,.3,2.4))+.2*crack*(1 if s<BREAK else math.exp(-(s-BREAK)*1.6))
    FLASH.energy=4*crack**2*(1 if s<BREAK else math.exp(-(s-BREAK)*2.4)); fo.location=(OX,-.10 if s<BREAK else -.30,OZ+UPBY)
    RIM.energy=1.6+4*MAG(s)
    for l_,p in lamps[:5]: l_.energy=p*(1-.30*ease(s,3.0,3.8))
    fin=ease(s,6.6,8.6)
    for i,(pw,p) in enumerate(CARDS): pw.inputs[1].default_value=p*(1-.22*ease(s,3.0,3.8))*(1-.5*fin if i==2 else 1)
    s_=ease(s,LAST+.1,LAST+1.3) if ph is None else ph; amt=math.sin(math.pi*s_)**2; SWEEP.location.x=-3.4+6.8*s_; SWEEP.data.energy=(170 if ph is None else 80)*amt; SWEEP.rotation_euler=(Vector((SWEEP.location.x*.15,0,.8))-SWEEP.location).to_track_quat('-Z','Y').to_euler()
SW=bpy.data.lights.new('sweep','AREA'); SW.shape='RECTANGLE'; SW.size=.5; SW.size_y=3.6; SW.energy=0; SW.color=(1,.985,.965); SWEEP=bpy.data.objects.new('sweep',SW); sc.collection.objects.link(SWEEP); SWEEP.location=(-3.4,-4.6,2.2); SWEEP.visible_camera=False
frames=[int(v) for v in FR.split(',')] if ':' not in FR else list(range(*[int(v) for v in FR.split(':')]))
import time
for m_ in frames:
    path=os.path.join(OUT,f'{m_:03d}.png')
    if os.path.exists(path): continue
    s=m_/30; ph=None if m_<FILM else ((m_-FILM)%LOOP)/LOOP; still=9. if m_>=FILM else s; t_=time.time()
    liquid_at(s if m_<FILM else 9+ph*8,ph); camera_at(still); runs_at(still); emblem_at(still,ph); bpy.context.view_layer.update()
    f_=1-.45*ease(still,6.6,8.6); knob(FL,'Specular IOR Level',.5*f_); knob(FL,'Coat Weight',.35*f_)
    knob(FL,'Base Color',tuple(c*(1-.6*ease(still,6.6,8.6)) for c in (.008,.0115,.010))+(1,))
    sc.render.filepath=path; t1_=time.time(); bpy.ops.render.render(write_still=True); print('TIMES',m_,round(t1_-t_,1),round(time.time()-t1_,1),flush=True)
