"""Run with blender -b --factory-startup -P tools/blender/crew.py"""
import bpy as b, os
from math import *
b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
arm=b.data.armatures.new('CrewRig')
rig=b.data.objects.new('Wren',arm)
b.context.collection.objects.link(rig)
b.context.view_layer.objects.active=rig
b.ops.object.mode_set(mode='EDIT')
def bone(name,x,y,z,parent=None):
    t=arm.edit_bones.new(name)
    t.head=(x,y,z)
    t.tail=(x,y,z+.075)
    if parent:t.parent=arm.edit_bones[parent]
bone('hips',0,0,.965)
bone('spine',0,0,1.04,'hips')
bone('head',0,0,1.54,'spine')
for s,n in [(-1,'L'),(1,'R')]:
    bone('thigh'+n,s*.112,0,.94,'hips')
    bone('shin'+n,s*.122,-.01,.524,'thigh'+n)
    bone('foot'+n,s*.126,0,.126,'shin'+n)
    bone('arm'+n,s*.247,0,1.435,'spine')
    bone('fore'+n,s*.314,0,1.126,'arm'+n)
b.ops.object.mode_set(mode='OBJECT')
materials=[]
def mat(name,c,m=0,r=.65):
    a=b.data.materials.new(name)
    a.use_nodes=True
    node=a.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*c,1)
    node.inputs['Roughness'].default_value=r
    node.inputs['Metallic'].default_value=m
    a.diffuse_color=(*c,1)
    a.metallic=m
    a.roughness=r
    materials.append(a)
mat('Crimson',(.239,.004,.011))
mat('Cordura',(.012,.016,.023))
mat('Boot',(.009,.012,.017),.15,.32)
mat('Buckles',(.24,.26,.28),.83,.27)
mat('Mask',(.097,.125,.154),.74,.27)
mat('Champagne',(.82,.47,.18),.84,.22)
mat('Piping',(.15,.003,.009))
mat('Eye',(.001,.002,.004),.3,.13)
mat('Stitch',(.65,.029,.03))
V=[]; F=[]; W=[]; M=[]
def mesh(v,f,mi,j,smooth=True):
    a=len(V)
    V.extend(v)
    for i,q in enumerate(v):
        w={j:1} if type(j)==str else j(q)
        W.append(w)
    for t in f:
        F.append([a+i for i in t])
        M.append((mi,smooth))
def tube(j,mi,rings,N=28,fold=0):
    # z, x radius, depth radius, x, y
    v=[]; f=[]
    for k,(z,w,d,x,y) in enumerate(rings):
        for i in range(N):
            a=2*pi*i/N
            t=fold*.69*(.53*sin(5*a+z*25)+.4*sin(11*a+z*8)+sin(102*z+3*sin(a*2+z*8)+2*sin(a*3+z*15))+.35*cos(174*z+sin(a*3)))
            v.append((x+(w+t)*cos(a),y+(d+t)*sin(a),z))
            if k:
                l=(k-1)*N+i
                p=(k-1)*N+(i+1)%N
                f.append((l,p,p+N,l+N))
    f.extend([tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))])
    mesh(v,f,mi,j,N>10)
def cloth(j,mi,rings,fold=.005):
    a=[]
    for u,v in zip(rings,rings[1:]):
        n=max(1,int((v[0]-u[0])*115))
        a.extend([[x+(y-x)*i/n for x,y in zip(u,v)] for i in range(n)])
    tube(j,mi,a+[rings[-1]],36,fold)
def band(j,m,x,y,z,w,d,h):
    tube(j,m,[(z+h*k/2,w*r,d*r,x,y) for k,r in [(-1,.95),(-.78,1),(.78,1),(1,.95)]])
def box(j,m,x,y,z,w,d,h,tilt=0,roll=0):
    v=[]
    for k in [-1,1]:
        for i,l in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            a=i*w/2; c=k*h/2; e=l*d/2
            v.append((x+a*cos(tilt)+c*sin(tilt),y+e*cos(roll)-c*sin(roll),z+c*cos(tilt)*cos(roll)-a*sin(tilt)+e*sin(roll)))
    mesh(v,[(0,3,2,1),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m,j,False)
def blend(a,b,z,r):
    def weight(v):
        k=max(0,min(1,(v[2]-z)/r+.5))
        return {a:1-k,b:k}
    return weight
cloth(blend('hips','spine',1.05,.21),0,[(.863,.151,.074,0,0),(.94,.211,.137,0,.005),(1.05,.173,.119,0,0),(1.12,.182,.129,0,0),(1.22,.19,.13,0,0),(1.34,.227,.144,0,0),(1.405,.25,.14,0,0),(1.47,.243,.115,0,.004),(1.52,.133,.094,0,0)],.004)
band('hips',1,0,0,1.037,.199,.143,.074)
box('hips',3,0,-.146,1.04,.091,.015,.048)
box('hips',1,0,-.156,1.04,.067,.012,.03)
box('spine',1,0,-.14,1.29,.02,.016,.41)
box('spine',3,0,-.152,1.29,.004,.003,.39)
for i in range(35): box('spine',3,0,-.154,1.1+i*.01,.009,.002,.002)
for s,n in [(-1,'L'),(1,'R')]:
    x=s*.123; l='thigh'+n; f='foot'+n; a='arm'+n; g='fore'+n
    cloth(blend('shin'+n,l,.522,.17),0,[(.142,.075,.071,x,0),(.24,.08,.08,x,0),(.365,.093,.097,x,.01),(.486,.082,.083,x,0),(.54,.09,.095,x,-.014),(.63,.097,.1,x,0),(.78,.115,.119,x,0),(.91,.115,.13,x*.9,0),(.995,.09,.109,x*.9,.002)])
    band(l,1,x,0,.673,.111,.113,.037)
    box(l,6,s*.232,.005,.759,.037,.166,.165)
    box(l,0,s*.254,.005,.81,.012,.178,.055)
    for i in [-1,1]:box(l,1,s*.261,i*.05,.78,.008,.025,.095)
    tube(f,2,[(.014,.082,.157,x,-.046),(.076,.086,.161,x,-.046),(.102,.082,.145,x,-.04),(.145,.075,.094,x,-.005),(.215,.078,.082,x,0)])
    band(f,1,x,-.046,.033,.088,.167,.05)
    for i in range(6):box(f,1,x,-.121+i*.008,.109+i*.016,.09,.022,.011)
    band(f,1,x,0,.208,.083,.09,.025)
    cloth(blend(g,a,1.128,.17),0,[(.864,.058,.056,s*.33,-.046),(.925,.068,.07,s*.329,-.04),(1.04,.081,.082,s*.321,-.011),(1.13,.071,.078,s*.316,0),(1.24,.081,.088,s*.29,0),(1.36,.089,.101,s*.266,0),(1.438,.087,.094,s*.239,0),(1.49,.056,.061,s*.226,0),(1.503,.028,.034,s*.218,0)])
    band(a,1,s*.292,0,1.237,.089,.094,.043)
    band(g,1,s*.33,-.046,.876,.064,.065,.057)
    band(g,2,s*.332,-.054,.802,.044,.061,.115)
    for i in range(4):
        y=-.096+i*.028
        tube(g,2,[(.693+abs(i-1)*.01,.012,.011,s*.303,y),(.724,.016,.014,s*.328,y),(.775,.018,.016,s*.337,y)])
    band(g,2,s*.307,-.109,.78,.021,.022,.078)
    for y in [-1,1]:
        box('spine',1,s*.123,y*.12,1.302,.056,.039,.43,s*.18)
        box('spine',3,s*.129,y*.143,1.34,.063,.011,.055,s*.18)
        box('spine',1,s*.129,y*.151,1.34,.049,.01,.038,s*.18)
        for i in [-1,1]:box('spine',2,s*.123+i*.022,y*.141,1.302,.003,.004,.42,s*.18)
    box('spine',1,s*.163,0,1.491,.058,.244,.04)
    box('hips',1,s*.147,.106,1.024,.084,.082,.119)
    box('hips',2,s*.147,.158,1.054,.085,.025,.055)
    box('spine',1,s*.119,-.15,1.219,.094,.026,.113)
    box('spine',2,s*.119,-.165,1.249,.098,.012,.044)
box('spine',1,0,.142,1.305,.255,.036,.286)
for i in range(5):box('spine',2,0,.167,1.21+i*.046,.233,.02,.024)
for s in [-1,1]:box('spine',8,.024*s,.181,1.36,.016,.005,.09,s*.5)
band('spine',1,0,0,1.544,.095,.091,.164)
cloth('spine',0,[(1.436,.127,.112,0,.033),(1.504,.169,.145,0,.04),(1.55,.164,.144,0,.036),(1.59,.138,.135,0,.033)],.007)
cloth('head',0,[(1.515,.099,.11,0,.02),(1.61,.126,.143,0,.016),(1.746,.15,.171,0,0),(1.817,.137,.154,0,.002),(1.87,.094,.111,0,.008),(1.889,.048,.064,0,.009),(1.893,.008,.009,0,0)],.002)
# Folded metal face, separately inset smoked lenses
tube('head',1,[(1.563,.051,.077,0,-.073),(1.617,.087,.089,0,-.056),(1.731,.124,.119,0,-.052),(1.796,.106,.105,0,-.045)])
for s in [-1,1]:
    def face(m,pts):
        q=[(s*x,-y,z) for x,y,z in pts]
        mesh(q,[tuple(range(len(q)))],m,'head',False)
    A=(0,.212,1.736);B=(.116,.139,1.775);C=(.08,.139,1.825);D=(0,.167,1.848)
    E=(.121,.125,1.694);G=(.084,.13,1.605);H=(0,.172,1.555)
    I=(0,.235,1.668);J=(.036,.205,1.69);K=(.104,.159,1.729);L=(.027,.208,1.723)
    face(4,[A,B,C]);face(4,[A,C,D]);face(7,[A,B,E,J,I])
    face(4,[A,L,J,I]);face(4,[J,K,E]);face(4,[J,E,G]);face(4,[I,J,G]);face(4,[I,G,H])
    face(5,[(0,.214,1.734),(.117,.141,1.773),(.114,.144,1.782),(0,.216,1.746)])
    face(5,[(0,.238,1.67),(.009,.23,1.676),(.004,.178,1.562),(0,.175,1.556)])
    face(5,[(.037,.207,1.692),(.104,.161,1.731),(.099,.164,1.722),(.039,.207,1.686)])
    for i in range(3):
        x=.033+i*.012
        face(1,[(x,.213-i*.014,1.642),(x+.006,.207-i*.014,1.645),(x+.006,.183-i*.01,1.603),(x,.19-i*.01,1.6)])
data=b.data.meshes.new('Tailored suit')
data.from_pydata(V,[],F)
data.update()
obj=b.data.objects.new('Crew',data)
b.context.collection.objects.link(obj)
for m in materials:data.materials.append(m)
for p,(m,s) in zip(data.polygons,M):p.material_index=m;p.use_smooth=s
for j in arm.bones:obj.vertex_groups.new(name=j.name)
for i,ws in enumerate(W):
    for j,w in ws.items():
        if w:obj.vertex_groups[j].add([i],w,'REPLACE')
obj.parent=rig
obj.modifiers.new('Rig','ARMATURE').object=rig
b.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/models/wren.glb'),export_animations=False)
