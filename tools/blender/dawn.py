"""Crimson Dawn • seven miniatures, one draw per material and prop."""
import bpy, math
from pathlib import Path
from math import pi, sin, cos
b=bpy.ops
b.object.select_all(action='SELECT')
b.object.delete()
def finish(name,c,metal=.15,rough=.32,glow=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF').inputs
    p['Base Color'].default_value=(*c,1)
    p['Metallic'].default_value=metal
    p['Roughness'].default_value=rough
    p['Emission Color'].default_value=(*c,1)
    p['Emission Strength'].default_value=glow
    return m
gold=finish('Electrum',(1,.49,.07),.85,.23,.16)
light=finish('Filament',(1,.53,.16),.4,.21,3)
onyx=finish('Enamel',(.022,.042,.081),.56)
ruby=finish('Spinel',(.98,.012,.14),.47,.11,.46)
blue=finish('Moonstone',(.038,.59,.95),.44,.13,.43)
paper=finish('Linen',(.88,.71,.48),0,.7)
jade=finish('Ink',(.024,.31,.28))
parts=[]
def part(m):
    o=bpy.context.object
    o.data.materials.append(m)
    parts.append(o)
    return o
def box(m,p,s,a=0,r=.01):
    b.mesh.primitive_cube_add(size=1,location=p)
    o=part(m);o.scale=s
    b.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.y=a
    mod=o.modifiers.new('Rolled edges','BEVEL')
    mod.width=r;mod.segments=3
    b.object.modifier_apply(modifier=mod.name)
def ring(m,r,t=.013,tilt=0,z=0):
    b.mesh.primitive_torus_add(major_segments=48,minor_segments=8,major_radius=r,minor_radius=t,location=(0,0,z),rotation=(pi/2,tilt,tilt))
    part(m)
def gem(m,x,y,z,r):
    b.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(x,y,z))
    part(m)
def save(name):
    b.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    b.object.join()
    b.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.context.object.name=name
    parts.clear()
for i in range(4):
    z=(i-1.5)*.085
    box(paper,(0,0,z),(.56,.29,.08))
    for j in [-1,1]:box(jade,(0,0,z+j*.034),(.562,.293,.008))
for s in [-1,1]:
    box(ruby,(s*.146,0,0),(.065,.306,.351))
    box(gold,(s*.146,0,0),(.012,.31,.354))
box(jade,(0,0,.175),(.51,.248,.009))
box(gold,(0,0,.182),(.094,.094,.01))
save('Notes')
for x,z in [(-.17,-.09),(.17,-.09),(0,.096)]:
    box(gold,(x,0,z),(.324,.44,.18),r=.032)
    box(onyx,(x,-.221,z),(.084,.008,.084),pi/4)
    box(light,(x,-.23,z),(.043,.009,.043),pi/4)
    for s in [-1,1]:box(light,(x+.103*s,-.221,z),(.006,.005,.071))
save('Ingots')
for name,mat in [('Star',blue),('Sun',ruby),('Orbit',light),('Prism',jade)]:
    ring(gold,.327,.021)
    ring(light,.298,.005)
    gem(mat,0,0,0,.225 if name!='Orbit' else .108)
    for s in [-1,1]:
        ring(gold,.256,.014,s*.83)
    for i in range(16):
        a=i*pi/8
        box(gold,(.334*sin(a),0,.334*cos(a)),(.028,.056,.143 if i%4==0 else .052),a)
        if i%4==0:gem([ruby,light,blue,jade][i//4] if name=='Prism' else mat,.388*sin(a),0,.388*cos(a),.042)
    save(name)
box(paper,(0,0,0),(.62,.059,.395))
for i in [-1,1]:
    box(gold,(i*.153,-.032,.09),(.365,.015,.017),-.53*i)
box(ruby,(0,-.048,0),(.12,.034,.12),pi/4,.013)
box(gold,(0,-.069,0),(.064,.01,.064),pi/4)
save('Letter')
b.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[2]/'public/assets/models/dawn.glb'),export_format='GLB',export_yup=True)
