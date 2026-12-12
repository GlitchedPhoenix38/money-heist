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
    bone('fore'+n,s*.305,0,1.126,'arm'+n)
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
            t=fold*(.24+.32*cos(16*z+sin(a*3))**2)*(.53*sin(5*a+z*25)+.4*sin(11*a+z*8)+sin(88*z+3*sin(a*2+z*8)+2*sin(a*3+z*15))+.35*cos(174*z+sin(a*3)))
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

def export(name):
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
    b.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/models/'+name+'.glb'),export_animations=False)
