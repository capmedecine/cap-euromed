import bpy,pickle,sys,numpy as np
from mathutils import Vector,Matrix
d=pickle.load(open('mesh.pkl','rb')); n=Vector(d['n']);c=Vector(d['c'])
out,W,HH,S=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(name,col,rough=.4,sss=.15,cap=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(3,1,.6); b.inputs['Coat Weight'].default_value=.25
    N=nt.nodes.new; L=nt.links.new
    no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.18; no.inputs['Detail'].default_value=6
    tc=N('ShaderNodeTexCoord'); L(tc.outputs['Object'],no.inputs['Vector'])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*[x*.72 for x in col],1); mx.inputs[7].default_value=(*[min(1,x*1.2) for x in col],1); L(no.outputs[0],mx.inputs[0]); last=mx
    if cap:
        g=N('ShaderNodeNewGeometry'); dp=N('ShaderNodeVectorMath'); dp.operation='DOT_PRODUCT'; dp.inputs[1].default_value=n; L(g.outputs['True Normal'],dp.inputs[0])
        r=N('ShaderNodeMapRange'); r.inputs[1].default_value=.97; r.inputs[2].default_value=.995; L(dp.outputs['Value'],r.inputs[0])
        m2=N('ShaderNodeMix'); m2.data_type='RGBA'; L(r.outputs[0],m2.inputs[0]); L(mx.outputs[2],m2.inputs[6]); m2.inputs[7].default_value=(*cap,1); last=m2
    L(last.outputs[2],b.inputs['Base Color'])
    bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.12; L(no.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal'])
    return m
M=dict(ventricules=mat('v',(.30,.022,.018),cap=(.46,.06,.045)),oreillettes=mat('o',(.34,.04,.035),cap=(.55,.13,.10)),pulm=mat('pu',(.62,.20,.15),cap=(.8,.42,.34)),vaisseaux=mat('a',(.62,.20,.15),cap=(.8,.42,.34)),
 valve=mat('va',(.86,.70,.55),.35,.3),piliers=mat('p',(.36,.035,.03)))
ZOOM=len(sys.argv)>8 and sys.argv[8]=='zoom'
if not ZOOM: d['R']={k:v for k,v in d['R'].items() if not k.endswith('_av')}
M['arteres']=mat('art',(.55,.03,.025),.35,.1); M['veines']=mat('vei',(.10,.09,.32),.4,.1); M['os']=mat('os',(.80,.70,.54),.5,.15); M['cartilage']=mat('car',(.66,.70,.68),.35,.2)
for q in('ventricules','oreillettes'):
    M[q+'_av']=M[q].copy(); nt=M[q+'_av'].node_tree
VAL={}
def coupe(m,kind):
    nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; sh=nt.nodes['Principled BSDF']; geo=N('ShaderNodeNewGeometry')
    def vm(op,a,b=None):
        q=N('ShaderNodeVectorMath'); q.operation=op
        for i,x in enumerate((a,b)):
            if x is None: continue
            if hasattr(x,'type'): L(x,q.inputs[i])
            else: q.inputs[i].default_value=x
        return q
    pos=geo.outputs['Position']
    if kind=='plan':
        s1=vm('SUBTRACT',pos,c); val=vm('DOT_PRODUCT',s1.outputs[0],n).outputs['Value']; op='GREATER_THAN'
    else:
        s1=vm('SUBTRACT',pos,(0,0,0)); cr=vm('CROSS_PRODUCT',s1.outputs[0],(0,0,1)); le=vm('LENGTH',cr.outputs[0]); dt=vm('DOT_PRODUCT',s1.outputs[0],(0,0,1))
        dv=N('ShaderNodeMath'); dv.operation='DIVIDE'; L(le.outputs['Value'],dv.inputs[0]); L(dt.outputs['Value'],dv.inputs[1]); val=dv.outputs[0]; op='LESS_THAN'; VAL.setdefault('axe',[]).append((s1,cr,dt))
    t=N('ShaderNodeMath'); t.operation=op; L(val,t.inputs[0]); VAL.setdefault(kind,[]).append(t.inputs[1])
    tp=N('ShaderNodeBsdfTransparent'); mx=N('ShaderNodeMixShader'); L(t.outputs[0],mx.inputs[0]); L(sh.outputs[0],mx.inputs[1]); L(tp.outputs[0],mx.inputs[2]); L(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
for q in('arteres','veines')+(('ventricules_av','oreillettes_av') if ZOOM else ()): coupe(M[q],'plan')
if ZOOM:
    for q,(v,f) in pickle.load(open('cage.pkl','rb')).items():
        me=bpy.data.meshes.new(q); me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist()); me.shade_smooth(); me.materials.append(M[q]); sc.collection.objects.link(bpy.data.objects.new(q,me)); coupe(M[q],'trou')
for k,(v,f) in d['R'].items():
    me=bpy.data.meshes.new(k); me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist()); me.shade_smooth(); o=bpy.data.objects.new(k,me); sc.collection.objects.link(o)
    me.materials.append(M.get(k) or (M['piliers'] if k.startswith('piliers') else M['valve']))
up=Vector((0,0,1)); up=(up-n*up.dot(n)).normalized(); right=up.cross(n).normalized()
ctr=c+up*15
def look(o,p,t,u=up):
    z=(p-t).normalized(); x=u.cross(z).normalized(); y=z.cross(x); o.matrix_world=Matrix.Translation(p)@Matrix((x,y,z)).transposed().to_4x4()
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=85; cam.data.clip_end=5000; cam.data.sensor_fit='HORIZONTAL'
look(cam,ctr+n*335+right*20-up*45,ctr)
def area(p,e,s,col):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=col; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); look(o,p,ctr)
area(ctr+n*200-right*220+up*160,1.5e6,120,(1,.95,.88)); area(ctr+n*220+right*200-up*20,4e5,160,(.8,.88,1)); area(ctr-n*180+up*180+right*80,1.6e6,100,(1,.9,.85))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.93,.80,.64,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75

# --- mouvement
from battement import Coeur
K=Coeur(d,np.array(right),np.array(up),np.array(n))
rest={k:np.asarray(v,'f8') for k,(v,f) in d['R'].items()}
prep={k:K.poids(v,k) for k,v in rest.items()}
K.init_valves(rest)
from valves import tubes_faces
VM=[]
for j,(v,idx,at) in enumerate(K.va):
    g,_=v.forme(0); me=bpy.data.meshes.new(f'f{j}'); me.from_pydata(g.tolist(),[],v.fac); me.shade_smooth(); me.materials.append(M['valve']); o=bpy.data.objects.new(f'f{j}',me); sc.collection.objects.link(o)
    so=o.modifiers.new('e','SOLIDIFY'); so.thickness=1.1; so.offset=0
    mc=bpy.data.meshes.new(f'c{j}'); F=tubes_faces(len(idx)); mc.from_pydata(np.zeros((len(idx)*45,3)).tolist(),[],F); mc.shade_smooth(); mc.materials.append(M['valve']); sc.collection.objects.link(bpy.data.objects.new(f'c{j}',mc)); VM.append((me,mc))

blue=mat('bl',(.05,.035,.22),.3,.2); red=mat('re',(.62,.012,.01),.3,.2)
for q_ in(blue,red): q_.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=0; q_.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.5
bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1); base=bpy.context.object; me0=base.data
co=np.empty(len(me0.vertices)*3); me0.vertices.foreach_get('co',co); co=co.reshape(-1,3); q=np.hypot(co[:,0],co[:,1]); co[:,2]*=.18+.30*q*q; co*=2.3
me0.vertices.foreach_set('co',co.ravel()); me0.shade_smooth(); bpy.data.objects.remove(base)
glob=[]
for i in range(K.nb):
    me=me0.copy() if i in(0,K.nb//2) else me; 
    if i in(0,K.nb//2): me.materials.clear(); me.materials.append(blue if i==0 else red)
    o=bpy.data.objects.new('g',me); sc.collection.objects.link(o); glob.append(o)
g,_=K.pul.forme(1); mp=bpy.data.meshes.new('pul'); mp.from_pydata(g.tolist(),[],K.pul.fac); mp.shade_smooth(); mp.materials.append(M['valve']); o=bpy.data.objects.new('pul',mp); sc.collection.objects.link(o); so=o.modifiers.new('e','SOLIDIFY'); so.thickness=.9; so.offset=0
from battement import sig
def pose(t):
    PP={}
    for k,v in rest.items():
        me=bpy.data.meshes[k]; PP[k]=K.deforme(v,prep[k],t); me.vertices.foreach_set('co',PP[k].astype('f4').ravel()); me.update()
    for j,(me,mc) in enumerate(VM):
        a,b=K.valve(j,t,PP); me.vertices.foreach_set('co',a.astype('f4').ravel()); me.update(); mc.vertices.foreach_set('co',b.astype('f4').ravel()); mc.update()
    mp.vertices.foreach_set('co',K.pul.forme(float(sig(t)))[0].astype('f4').ravel()); mp.update()
    P,A,E=K.sang(t)
    for o,p,a,e in zip(glob,P,A,E): o.location=p; o.rotation_euler=a; o.scale=(max(e,1e-3),)*3; o.hide_render=bool(e<.02)
sc.render.film_transparent=True; sc.cycles.transparent_max_bounces=64; sc.render.engine='CYCLES'; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.device='CPU'; sc.render.use_persistent_data=True
sc.render.resolution_x=W; sc.render.resolution_y=HH; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
G_=float(sys.argv[7]) if len(sys.argv)>7 else 0   # transparence du tronc pulmonaire
if G_:
    nt=bpy.data.materials['pu'].node_tree; b_=nt.nodes['Principled BSDF']; tp=nt.nodes.new('ShaderNodeBsdfTransparent'); mi_=nt.nodes.new('ShaderNodeMixShader'); mi_.inputs[0].default_value=G_
    nt.links.new(b_.outputs[0],mi_.inputs[1]); nt.links.new(tp.outputs[0],mi_.inputs[2]); nt.links.new(mi_.outputs[0],nt.nodes['Material Output'].inputs[0])
for x in VAL['plan']: x.default_value=1.5
T=int(sys.argv[5]); a_=sys.argv[6]; L_=range(*map(int,a_.split(':'))) if ':' in a_ else [int(x) for x in a_.split(',')]
from battement import ss
if ZOOM:   # plongee : cage thoracique -> coeur entier -> coupe
    cam.data.sensor_width=36/.84; cam.data.shift_y=-23/1080
    p1=ctr+n*335+right*20-up*45; d1=(p1-ctr); f_=Vector((0.05,-1,.10)).normalized()
for i in L_:
    if ZOOM:
        u=i/(T-1); e=float(ss(0,.74,u)); D_=(f_.lerp(d1.normalized(),e)).normalized(); dist=float(np.exp(np.log(840)*(1-e)+np.log(d1.length)*e)); u0=Vector((0,0,1)); u_=(u0-D_*u0.dot(D_)).normalized()
        up_=u_.lerp(up,e).normalized(); look(cam,ctr+D_*dist,ctr,up_); r_=max(0.,float((u-.12)/.50))**1.6*.62 if u>.12 else 0.
        for x in VAL['trou']: x.default_value=r_
        for s1,cr,dt in VAL['axe']: s1.inputs[1].default_value=ctr+D_*dist; cr.inputs[1].default_value=-D_; dt.inputs[1].default_value=-D_
        h=float(ss(.70,1.0,u)); 
        for q in('os','cartilage'): bpy.data.objects[q].hide_render=u>.60

        for x in VAL['plan']: x.default_value=75*(1-h)+1.5*h
        mi_.inputs[0].default_value=G_*float(ss(.80,1.0,u)); pose((i+1-T)/T)
    else: pose(i/T)
    sc.render.filepath=f'{out}{i:04d}.png'; bpy.ops.render.render(write_still=True)
