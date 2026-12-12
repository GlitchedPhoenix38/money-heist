"""Original kinetic jewellery for the simulation. Blender Z up, -Y forward."""
import bpy as b
from math import pi, cos, sin
from mathutils import Vector
import os

b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
def material(name, rgb, metal, rough):
    m=b.data.materials.new(name)
    m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*rgb,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=rough
    m.diffuse_color=(*rgb,1)
    m.metallic=metal
    m.roughness=rough
    return m

dark=material('Graphite',(.021,.033,.057),.74,.24)
trim=material('Palladium',(.62,.68,.75),.86,.21)
shell=material('Porcelain',(.79,.74,.6),.36,.31)
copper=material('Copper',(.86,.31,.064),.79,.24)
def part(m,rot=(0,0,0)):
    obj=b.context.object
    obj.rotation_euler=rot
    obj.data.materials.append(m)
    for p in obj.data.polygons:p.use_smooth=True
    return obj
def gem(m,loc,radii):
    b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=loc)
    obj=part(m)
    obj.scale=radii
def orbit(m,loc,r,t,tilt=0,arc=1):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=40,minor_segments=8,location=loc)
    obj=part(m,(pi/2,tilt,0))
    obj.scale.x=arc
for i,name in enumerate(['Halo','Ripple','Eclipse']):
    glow=material(name+'Light',(.3,.9,.99),0,.18)
    r=[.105,.135,.19][i]
    gem(dark,(0,.034,0),(.083,.112,.087))
    for y in [.018,.053,.09]:orbit(trim,(0,y,0),.079-(y-.018)*.24,.007)
    orbit(copper,(0,-.041,0),r,.014)
    orbit(glow,(0,-.058,0),r,.006)
    gem(glow,(0,-.115,0),(r*.44,r*.6,r*.44))
    for j in range(i+1):
        orbit(trim if j%2 else dark,(0,-.12-.029*j,0),r*.79,.011,pi*j/3,.54)
    n=[3,6,4][i]
    for k in range(n):
        a=2*pi*k/n
        x,z=r*cos(a),r*sin(a)
        gem(shell if i!=1 else copper,(x,-.082,z),(.032+i*.009,.097+i*.038,.032+i*.009))
        gem(dark,(x,-.117,z),(.034+i*.009,.066+i*.038,.034+i*.009))
        gem(glow,(x,-.179-i*.038,z),(.023,.029,.023))
    if i==2:
        orbit(dark,(0,-.148,0),r*1.17,.024)
        orbit(glow,(0,-.16,0),r*1.22,.012)
    b.ops.object.select_all(action='SELECT')
    b.ops.object.join()
    b.context.object.name=name
    b.context.scene.cursor.location=(0,0,0)
    b.ops.object.origin_set(type='ORIGIN_CURSOR')
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    b.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/models/'+name.lower()+'.glb'),export_animations=False)
    b.ops.object.delete()
