"""Original kinetic jewellery, Stage 8 detailing. Blender Z up, -Y forward.
Keep the original device radii, grip/scene origin and forward emitter envelope.
"""
import bpy as b, bmesh
from math import pi, cos, sin, ceil
import os

b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
def material(name,rgb,metal,rough):
    m=b.data.materials.new(name);m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*rgb,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=rough
    m.diffuse_color=(*rgb,1);m.metallic=metal;m.roughness=rough
    return m

# Reuse the original palette names and five primitive slots per asset.
dark=material('Graphite',(.023,.035,.052),.72,.33)
trim=material('Palladium',(.59,.66,.72),.82,.26)
shell=material('Porcelain',(.80,.76,.64),.31,.37)
copper=material('Copper',(.75,.31,.082),.75,.28)
def part(m,rot=(0,0,0)):
    obj=b.context.object;obj.rotation_euler=rot
    obj.data.materials.append(m)
    for p in obj.data.polygons:p.use_smooth=True
    return obj
def gem(m,loc,radii):
    b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=loc)
    obj=part(m);obj.scale=radii
def orbit(m,loc,r,t,tilt=0,arc=1):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=48,minor_segments=8,location=loc)
    obj=part(m,(pi/2,tilt,0));obj.scale.x=arc
def mesh(m,verts,faces,name):
    data=b.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
    # Normal orientation is recalculated for the closed chamfered shell.
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(data);bm.free()
    obj=b.data.objects.new(name,data);b.context.collection.objects.link(obj)
    data.materials.append(m)
    return obj
def arc_band(m,y,r,w,d,start,end):
    """Beveled annular support segment, with a gap between neighboring pods."""
    bevel=min(w,d)*.23
    lo=r-w*.5;hi=r+w*.5;front=y-d*.5;back=y+d*.5
    profile=[(lo+bevel,front),(hi-bevel,front),(hi,front+bevel),(hi,back-bevel),
        (hi-bevel,back),(lo+bevel,back),(lo,back-bevel),(lo,front+bevel)]
    n=max(7,ceil(48*(end-start)/(2*pi)))
    verts=[];faces=[]
    for i in range(n+1):
        a=start+(end-start)*i/n
        for rr,yy in profile:verts.append((rr*cos(a),yy,rr*sin(a)))
        if i:
            for j in range(8):
                a0=(i-1)*8+j;a1=(i-1)*8+(j+1)%8
                faces.append((a0,a1,a1+8,a0+8))
    faces.extend([tuple(reversed(range(8))),tuple(range(len(verts)-8,len(verts)))])
    o=mesh(m,verts,faces,'Chamfered annular segment')
    for p in o.data.polygons:p.use_smooth=False

def pod(m,a,r,y,w,d,t,bevel):
    """Rounded faceted panel in radial/tangential device space."""
    loc=(r*cos(a),y,r*sin(a))
    b.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=b.context.object;o.data.materials.append(m);o.scale=(w,d,t)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.y=-a
    mod=o.modifiers.new('Machined edge','BEVEL');mod.width=bevel;mod.segments=2
    b.ops.object.modifier_apply(modifier=mod.name)
    for p in o.data.polygons:p.use_smooth=False
    return o

names=['Halo','Ripple','Eclipse']
glow_colors=[(.075,.79,.94),(.57,.19,.89),(.97,.43,.075)]
for i,name in enumerate(names):
    glow=material(name+'Light',glow_colors[i],0,.19)
    r=[.105,.135,.19][i]
    n=[3,6,4][i]
    # Original hand-facing profile and bands: no change to the grip region or
    # the runtime mount and tip transforms.
    gem(dark,(0,.034,0),(.083,.112,.087))
    for y in [.018,.053,.09]:orbit(trim,(0,y,0),.079-(y-.018)*.24,.007)
    # Refined support segments sit behind the original energy ring.
    for k in range(n):
        a=2*pi*k/n;span=pi/n
        arc_band(dark,-.019,r,.026+i*.008,.024+i*.005,a-span+.16,a+span-.16)
        arc_band(trim,-.032,r,.011+i*.004,.011,a-span+.25,a+span-.25)
    orbit(copper,(0,-.041,0),r,.014)
    orbit(glow,(0,-.058,0),r,.006)
    # The luminous central gem remains unobstructed inside its bezel.
    gem(glow,(0,-.115,0),(r*.44,r*.6,r*.44))
    orbit(dark,(0,-.096,0),r*.48,.009)
    orbit(trim,(0,-.104,0),r*.48,.0038)
    for j in range(i+1):
        orbit(trim if j%2 else dark,(0,-.12-.029*j,0),r*.79,.011,pi*j/3,.54)

    for k in range(n):
        a=2*pi*k/n;x,z=r*cos(a),r*sin(a)
        radial=.064+i*.018;depth=.194+i*.076
        # Maintain the original pod envelopes, using beveled ceramic/copper
        # shells with shaped graphite insets instead of undifferentiated balls.
        pod(shell if i!=1 else copper,a,r,-.082,radial*.91,depth*.81,radial*.82,.011+i*.002)
        pod(dark,a,r,-.117,radial*.88,(.132+i*.076)*.96,radial*.77,.009+i*.002)
        # inset radial rail, shallow contrasting caps and small fastener heads
        pod(trim,a,r+radial*.41,-.10,.006,depth*.43,radial*.63,.002)
        pod(copper if i!=1 else trim,a,r-radial*.39,-.129,.006,depth*.34,radial*.52,.0018)
        for y in [-.061,-.111]:
            gem(trim,(x+cos(a)*radial*.43,y,z+sin(a)*radial*.43),(.005,.004,.005))
        # Preserve the original emitter location and forward envelope.
        front=-.179-i*.038
        orbit(trim,(x,front+.013,z),.024,.004)
        gem(glow,(x,front,z),(.023,.029,.023))
        if i==1:
            # Ripple's six links carry a thin violet rail between housing pads.
            arc_band(glow,-.081,r*.84,.007,.008,a+.17,a+2*pi/n-.17)
        if i==2:
            # Eclipse's ceramic armor is framed by an additional dark brace.
            pod(dark,a,r,-.148,radial*.93,.046,radial*.83,.007)
            pod(shell,a,r+radial*.38,-.149,.009,.036,radial*.58,.0025)

    if i==2:
        # Retain the original dual-ring radius and forward position; insert
        # four flush copper sections into the graphite perimeter.
        orbit(dark,(0,-.148,0),r*1.17,.024)
        orbit(glow,(0,-.16,0),r*1.22,.012)
        for k in range(4):
            a=2*pi*k/4
            arc_band(copper,-.137,r*1.17,.018,.015,a+.22,a+pi/2-.22)
    b.ops.object.select_all(action='SELECT')
    b.context.view_layer.objects.active=next(o for o in b.context.selected_objects if o.type=='MESH')
    b.ops.object.join()
    b.context.object.name=name
    b.context.scene.cursor.location=(0,0,0)
    b.ops.object.origin_set(type='ORIGIN_CURSOR')
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    obj=b.context.object
    limits=[(min(v.co[axis] for v in obj.data.vertices),max(v.co[axis] for v in obj.data.vertices)) for axis in range(3)]
    print(name,'local bounds',limits)
    b.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/models/'+name.lower()+'.glb'),export_animations=False)
    b.ops.object.delete()
