"""City cast. Named wardrobe parts are shared and styled at spawn."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from rig import *
for name,col in [
    ('Jacket',(.04,.084,.16)),('Trousers',(.027,.033,.046)),('Shirt',(.66,.71,.72)),
    ('Skin',(.58,.302,.173)),('Hair',(.04,.023,.017)),('Leather',(.013,.014,.018)),
    ('Scarf',(.4,.046,.024)),('Iris',(.022,.015,.012)),('Mouth',(.34,.087,.066)),
    ('Lapel',(.08,.12,.21)),('Badge',(.74,.49,.18)),('LongHair',(.04,.025,.014)),
    ('Peak',(.02,.03,.05)),('Glasses',(.018,.021,.03)),('Beard',(.044,.026,.021)),('Braid',(.78,.48,.125)),('PeakLeather',(.012,.014,.019)),('Detail',(.035,.04,.045)),
    ('Sclera',(.77,.74,.68)),('Pupil',(.008,.006,.008)),('Lip',(.36,.13,.095)),
    ('SkinShade',(.31,.12,.075)),('Brow',(.04,.023,.017)),('SweepHair',(.04,.023,.017)),
    ('BunHair',(.04,.023,.017)),('BadgeTrim',(.18,.09,.037))]:
    mat(name,col,r=.37 if name in ('Sclera','Iris','Pupil') else .72 if name in ('Skin','Lip','SkinShade') else .44 if name in ('Leather','PeakLeather','Detail') else .65)
def oval(j,m,x,y,z,w,d,h,N=12):
    tube(j,m,[(z+h*sin(a),w*cos(a),d*cos(a),x,y) for a in [-1.52,-.91,-.41,0,.41,.91,1.52]],N)
S='spine';H='head'
# Moderate tessellation for tailored fabric, keeping the original silhouettes
# and blended knee/elbow/waist weights. No added joint or costume collision.
def tailored(j,m,profile,N=22,fold=.003):
    samples=[]
    for a,c in zip(profile,profile[1:]):
        n=max(1,ceil((c[0]-a[0])*26))
        samples.extend([tuple(x+(y-x)*k/n for x,y in zip(a,c)) for k in range(n)])
    tube(j,m,samples+[profile[-1]],N,fold)
body=[(.88,.224,.153,0,.006),(.927,.213,.145,0,.004),(1.092,.169,.111,0,0),
      (1.19,.174,.12,0,0),(1.35,.21,.14,0,0),(1.43,.237,.119,0,0),
      (1.48,.197,.106,0,0),(1.524,.087,.071,0,0)]
bodyweight=blend('hips',S,1.05,.21)
tailored(bodyweight,0,body,28,.0032)
legs={};sleeves={}
band(S,3,0,0,1.546,.066,.065,.166)
band(S,2,0,0,1.507,.091,.092,.067)
# Fit cloth panels onto the curved jacket instead of flat triangles that can
# cross its front. A small offset clears the tailored fabric's fold amplitude.
def frontpoint(profile,x,z,offset):
    for q,r in zip(profile,profile[1:]):
        if q[0]<=z<=r[0]:
            t=(z-q[0])/(r[0]-q[0])
            w,d,c,y=[u+(v-u)*t for u,v in zip(q[1:],r[1:])]
            return (x,y-d*sqrt(max(.001,1-((x-c)/w)**2))-offset,z)
    raise ValueError('point outside jacket')
def panel(j,m,profile,triangle,N=7):
    # Input is (x,z,offset). Tessellate each triangle in its own surface chart.
    a,c,e=triangle
    if (c[0]-a[0])*(e[1]-a[1])-(e[0]-a[0])*(c[1]-a[1])<0:c,e=e,c
    v=[];f=[];ix={}
    for i in range(N+1):
        for k in range(N-i+1):
            u=i/N;w=k/N
            ix[i,k]=len(v)
            v.append(frontpoint(profile,*[a[j]+(c[j]-a[j])*u+(e[j]-a[j])*w for j in range(3)]))
    for i in range(N):
        for k in range(N-i):
            f.append((ix[i,k],ix[i+1,k],ix[i,k+1]))
            if k<N-i-1:f.append((ix[i+1,k],ix[i+1,k+1],ix[i,k+1]))
    mesh(v,f,m,j,True)
def quad(j,m,profile,vertices,N=5):
    a,c,e,g=vertices
    panel(j,m,profile,[a,c,e],N);panel(j,m,profile,[a,e,g],N)
# The shirt insert follows the same tailored coat surface.
panel(S,2,body,[(-.078,1.516,.007),(.002,1.185,.007),(.078,1.516,.007)],12)
# A folded tie lies over the shirt, not a rectangular block.
tie=[(1.225,.001),(1.252,.022),(1.3,.019),(1.408,.014),(1.457,.015)]
for (za,wa),(zb,wb) in zip(tie,tie[1:]):
    for side in [-1,1]:
        quad(S,6,body,[(0,za,.017),(side*wa,za,.011),
            (side*wb,zb,.011),(0,zb,.017)],5)
quad(S,6,body,[(-.021,1.479,.018),(-.014,1.447,.016),
                    (.014,1.447,.016),(.021,1.479,.018)],5)
for i in range(3):
    z=1.019+i*.074
    x,y,z=frontpoint(body,0,z,.004)
    oval(S,5,x,y,z,.008,.0045,.008,8)
for s,n in [(-1,'L'),(1,'R')]:
    x=.118*s;g='fore'+n;f='foot'+n
    a=(s*.075,1.515,.010);c=(s*.139,1.431,.011);e=(s*.105,1.418,.013)
    g2=(s*.140,1.379,.009);tip=(s*.009,1.185,.009)
    for tri in [(a,c,e),(a,e,tip),(e,g2,tip)]:panel(S,9,body,tri,9)
    legs[n]=[(.087,.077,.082,x,0),(.158,.08,.091,x,0),(.185,.073,.079,x,0),
      (.39,.081,.086,x,.011),(.478,.078,.081,x,-.003),(.504,.075,.079,x,-.006),
      (.559,.083,.086,x,-.011),(.731,.09,.104,x,0),(.919,.099,.111,.09*s,0),(.986,.082,.08,.088*s,0)]
    tailored(blend('shin'+n,'thigh'+n,.524,.16),1,legs[n],22,.004)
    tube(f,5,[(.012,.073,.145,x,-.045),(.064,.076,.147,x,-.046),(.097,.068,.124,x,-.03),(.148,.059,.066,x,0)],20)
    sleeves[n]=[(.863,.056,.058,s*.324,-.042),(.896,.058,.066,s*.324,-.04),
      (1.054,.072,.076,s*.312,-.01),(1.105,.068,.072,s*.304,-.004),
      (1.143,.065,.068,s*.298,0),(1.18,.07,.073,s*.291,0),
      (1.332,.077,.082,s*.261,0),(1.436,.08,.089,s*.226,0),(1.482,.053,.056,s*.212,0)]
    tailored(blend(g,'arm'+n,1.129,.144),0,sleeves[n],22,.0035)
    band(g,2,.324*s,-.042,.853,.05,.052,.026)
    oval(g,3,.325*s,-.052,.795,.03,.048,.074)
    oval(g,3,.305*s,-.094,.791,.017,.021,.042)
    for i in range(4):oval(g,3,.32*s,-.083+i*.021,.735,.013,.011,.048)
    quad(S,9,body,[(s*.097,1.09,.007),(s*.167,1.09,.007),(s*.169,1.072,.006),(s*.098,1.072,.006)],5)
box(S,10,.111,-.138,1.37,.066,.008,.083)
box(S,12,-.123,-.14,1.368,.08,.011,.034)
# Civilian-only facial rig. The shared locomotion bones and rest transforms stay intact.
# Bone local Y follows Blender Z; X is horizontal and local Z faces forward.
b.context.view_layer.objects.active=rig
b.ops.object.mode_set(mode='EDIT')
bone('face',0,0,1.547,'head')
bone('jaw',0,.018,1.66,'face')
bone('nose',0,-.103,1.682,'face')
for s,n in [(-1,'L'),(1,'R')]:
    bone('eye'+n,s*.038,-.107,1.704,'face')
    bone('pupil'+n,s*.038,-.118,1.704,'eye'+n)
    bone('brow'+n,s*.04,-.104,1.725,'face')
    bone('corner'+n,s*.025,-.103,1.629,'face')
b.ops.object.mode_set(mode='OBJECT')
H='face'
mi={m.name:i for i,m in enumerate(materials)}
def clamp(v):return max(0,min(1,v))
def gauss(v):return exp(-v*v)
def faceweight(v):
    x,y,z=v
    jaw=clamp((1.674-z)/.072)*clamp((.068-y)/.13)
    corner=.48*gauss((abs(x)-.025)/.014)*gauss((z-1.629)/.019)*clamp((-y-.055)/.045)
    nose=.95*gauss(x/.023)*gauss((z-1.67)/.047)*clamp((-y-.075)/.04)*(1-jaw)*(1-corner)
    return {H:(1-jaw)*(1-corner)-nose,'nose':nose,'jaw':jaw*(1-corner),'corner'+('L' if x<0 else 'R'):corner}

# Connected head surface, with recessed sockets, cheek planes and chin/jaw profile.
# Front is negative Y, matching the original citizen and portrait camera.
rings=[
 (1.557,.035,.049,-.027),(1.571,.051,.063,-.029),
 (1.588,.069,.073,-.025),(1.607,.081,.081,-.018),
 (1.629,.085,.088,-.012),(1.642,.090,.092,-.010),
 (1.650,.093,.095,-.008),(1.657,.096,.098,-.007),
 (1.665,.098,.100,-.005),(1.674,.100,.103,-.003),
 (1.683,.101,.105,-.001),(1.69,.101,.106,0),(1.697,.099,.107,0),
 (1.704,.098,.107,0),(1.719,.097,.11,0),
 (1.735,.098,.113,0),(1.757,.098,.111,.003),
 (1.79,.093,.106,.007),(1.817,.076,.089,.009),
 (1.84,.047,.058,.009),(1.85,.012,.018,.009)]
v=[];f=[];N=80
for k,(z,w,d,c) in enumerate(rings):
    for i in range(N):
        a=2*pi*i/N;x=w*cos(a)
        front=max(0,-sin(a))**5
        sculpt=(.009*gauss((abs(x)-.039)/.024)*gauss((z-1.704)/.015)
                -.007*gauss((abs(x)-.066)/.025)*gauss((z-1.674)/.026)
                -.004*gauss((abs(x)-.04)/.025)*gauss((z-1.727)/.012)
                -.005*gauss(x/.038)*gauss((z-1.612)/.018)
                -.009*gauss(x/.040)*gauss((z-1.629)/.013)
                -.028*gauss(x/.018)*gauss((z-1.665)/.017)
                -.013*gauss(x/.0125)*gauss((z-1.697)/.025)
                -.007*gauss((abs(x)-.016)/.010)*gauss((z-1.656)/.008))
        v.append((x,c+d*sin(a)+front*sculpt,z))
        if k:
            l=(k-1)*N+i;p=(k-1)*N+(i+1)%N
            f.append((l,p,p+N,l+N))
f.extend([tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))])
mesh(v,f,mi['Skin'],faceweight)
# The nasal bridge, tip and alae are sculpted into the connected surface.
# Small nostril recess details follow the same nose joint.
for s in [-1,1]:
    oval('nose',mi['SkinShade'],s*.0105,-.123,1.654,.0042,.0018,.0019,10)

# Closed-at-rest lip contours and a deforming inner mouth. The dark inner
# ribbon stays between the upper lip and jaw-driven lower lip as it opens.
def mouthweight(v,lower):
    x=v[0];corner=clamp((abs(x)-.013)/.012)
    return {('jaw' if lower else H):1-corner,'corner'+('L' if x<0 else 'R'):corner}
def lips(material,upper,inner=False):
    v=[];f=[]
    for i in range(17):
        t=-1+2*i/16;x=.027*t;shape=max(0,1-t*t)**.7
        seam=1.629+.0025*abs(t)
        y=-.117+.013*t*t
        if inner:
            v.extend([(x,y+.0015,seam+.0015*shape),(x,y+.0015,seam-.0015*shape)])
        elif upper:
            v.extend([(x,y,seam),(x,y+.0015,seam+shape*(.0035+.0025*gauss((abs(t)-.28)/.2)))])
        else:
            v.extend([(x,y+.0015,seam-shape*.0055),(x,y,seam)])
        if i:f.append((2*i-2,2*i,2*i+1,2*i-1))
    # Inner strip: one edge stays on upper face, the other follows jaw.
    if inner:
        a=len(V);V.extend(v)
        W.extend(mouthweight(p,i%2==1) for i,p in enumerate(v))
        for q in f:F.append([a+i for i in reversed(q)]);M.append((material,True))
    else:mesh(v,f,material,lambda p:mouthweight(p,not upper))
lips(mi['Mouth'],True,True)
lips(mi['Lip'],True)
lips(mi['Lip'],False)

# A tapered tubular stroke for brows, eyelid rims, optical frames and sculpted
# hair ridges. No opaque discs over the eyes.
from mathutils import Vector
def stroke(j,m,points,radii,segments=8):
    v=[];f=[]
    for i,p in enumerate(points):
        axis=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)])
        axis.normalize()
        side=axis.cross(Vector((0,1,0))).normalized()
        if side.length<.01:side=axis.cross(Vector((0,0,1))).normalized()
        depth=axis.cross(side).normalized()
        for k in range(segments):
            a=2*pi*k/segments
            v.append(tuple(Vector(p)+radii[i]*(cos(a)*side+sin(a)*depth)))
            if i:
                l=(i-1)*segments+k;q=(i-1)*segments+(k+1)%segments
                f.append((l,q,q+segments,l+segments))
    f.extend([tuple(reversed(range(segments))),tuple(range(len(v)-segments,len(v)))])
    mesh(v,f,m,j)

for s,n in [(-1,'L'),(1,'R')]:
    eye='eye'+n;cx=s*.038
    # Almond outlines, spherical-looking sclera, small colored iris and pupil.
    # Both white and pupil inherit the eyelid squeeze about the eye center.
    pts=[(cx+.022*cos(a),-.106+.008*cos(a)**2,1.704+.007*sin(a)) for a in [i*2*pi/24 for i in range(25)]]
    stroke(eye,mi['SkinShade'],pts,[.0009]*len(pts))
    upper=pts[:13]
    stroke(eye,mi['Skin'],[(x,y+.0005,z+.001) for x,y,z in upper],[.0014]*len(upper))
    oval(eye,mi['Sclera'],cx,-.105,1.704,.0194,.0065,.0068,20)
    oval('pupil'+n,mi['Iris'],cx,-.1113,1.704,.0075,.0016,.0068,16)
    oval('pupil'+n,mi['Pupil'],cx,-.1129,1.704,.0038,.0008,.0039,12)
    brow=[(s*(.018+.009*i),-.112+.0011*i*i,1.725+.004*sin(i*pi/5)-.001*i) for i in range(6)]
    stroke('brow'+n,mi['Brow'],brow,[.0021,.003,.003,.0028,.002,.0009])
    # Ear outline, concha recess, inner ridge and lobe.
    oval(H,mi['Skin'],s*.097,.002,1.674,.016,.021,.033,18)
    oval(H,mi['SkinShade'],s*.107,-.015,1.676,.0065,.002,.020)
    oval(H,mi['Skin'],s*.106,-.014,1.655,.006,.003,.008)
    # Open spectacle rims, bridge and arms. Unobstructed eyes in dialogue.
    pts=[(s*.041+.031*cos(a),-.126+.005*cos(a)**2,1.704+.020*sin(a)) for a in [i*2*pi/28 for i in range(29)]]
    stroke(H,mi['Glasses'],pts,[.0021]*len(pts))
    stroke(H,mi['Glasses'],[(s*.073,-.12,1.711),(s*.095,-.057,1.713),(s*.11,.009,1.699)],[.0026,.0023,.0021])
stroke(H,mi['Glasses'],[(-.010,-.124,1.71),(0,-.13,1.716),(.010,-.124,1.71)],[.0021]*3)

# Continuous fitted hair shell, with a raised hairline at the front. The
# layered sweep, tied bun or longer nape are selectable original silhouettes.
# Hair surface follows the actual head cross-sections, preventing scalp
# breakthrough around the temples and crown. Ridges follow the same surface.
hair_rings=[r for r in rings if r[0]<1.817]+[
 (1.817,.083,.094,.009),(1.839,.061,.075,.010),(1.852,.043,.055,.010),
 (1.863,.023,.033,.010),(1.869,.004,.006,.010)]
def hairline(a):
    return 1.677+.078*max(0,-sin(a))**.65+.035*abs(cos(a))
def hairpoint(a,z,offset=0):
    for q,r in zip(hair_rings,hair_rings[1:]):
        if q[0]<=z<=r[0]:
            t=(z-q[0])/(r[0]-q[0])
            w,d,c=[u+(v-u)*t for u,v in zip(q[1:],r[1:])]
            break
    else:w,d,c=hair_rings[-1][1:]
    extra=.007*clamp((1.869-z)/.016)+offset
    return ((w+extra)*cos(a),c+(d+extra)*sin(a),z)
v=[];f=[];N=48
for k in range(12):
    for i in range(N):
        a=2*pi*i/N
        lower=hairline(a)+.001*cos(11*a)
        z=lower+(1.869-lower)*k/11
        v.append(hairpoint(a,z,.00055*sin(13*a+z*22)))
        if k:
            l=(k-1)*N+i;p=(k-1)*N+(i+1)%N
            f.append((l,p,p+N,l+N))
f.append(tuple(range(len(v)-N,len(v))))
mesh(v,f,mi['Hair'],H)
for i in range(10):
    a0=pi+.26+i*(pi-.52)/9
    points=[];radii=[]
    for k in range(12):
        t=k/11;a=a0+.47*sin(t*pi*.78)
        z=hairline(a0)+.004+(1.864-hairline(a0)-.004)*t
        points.append(hairpoint(a,z,.0017*sin(pi*t)))
        radii.append(.0008+.0045*sin(pi*t)**.8)
    stroke(H,mi['SweepHair'],points,radii,10)
oval(H,mi['LongHair'],0,.078,1.665,.104,.070,.143,20)
for s in [-1,1]:
    oval(H,mi['LongHair'],s*.086,.045,1.652,.028,.044,.133,14)
    for i in range(3):
        stroke(H,mi['LongHair'],[(s*(.067+.009*i),.082,1.778),(s*(.091+.006*i),.093,1.664),
          (s*(.076+.006*i),.088,1.539)],[.008,.011,.003])
oval(H,mi['BunHair'],0,.115,1.782,.061,.057,.064,20)
# Close-fitting beard with a distinct mouth opening, following the jaw.
for s in [-1,1]:
    stroke('jaw',mi['Beard'],[(s*.080,-.059,1.65),(s*.061,-.084,1.616),
        (s*.039,-.093,1.589),(s*.009,-.095,1.585)],[.006,.013,.013,.012],12)
    stroke(H,mi['Beard'],[(s*.006,-.115,1.643),(s*.022,-.111,1.64),(s*.037,-.098,1.634)],[.002,.005,.003])

# Keep the original uniform role silhouettes and insignia, including cap brim.
tube(H,12,[(1.766,.112,.13,0,0),(1.808,.114,.13,0,0),(1.864,.137,.151,0,-.011),
 (1.881,.128,.148,0,-.01),(1.893,.059,.074,0,0)],24)
band(H,16,0,0,1.793,.116,.132,.034)
band(H,15,0,0,1.803,.117,.133,.006)
box(H,15,0,-.154,1.842,.03,.009,.03,.785)
oval(H,16,0,-.11,1.773,.109,.087,.01)
for s in [-1,1]:
    box(S,15,s*.192,-.041,1.479,.096,.064,.015,-.17*s)
    box(S,16,s*.192,-.041,1.489,.071,.067,.009,-.17*s)
    for k in range(3):
        box(S,15,s*(.177+k*.017),-.041,1.495-k*.003,.009,.067,.009,-.17*s)
        oval('fore'+('R' if s>0 else 'L'),5,s*.379,-.036,.886+k*.018,.005,.006,.006,8)
box(S,mi['BadgeTrim'],.111,-.146,1.396,.067,.009,.012)
box(S,mi['BadgeTrim'],.111,-.146,1.346,.067,.009,.012)
box(S,mi['BadgeTrim'],.111,-.148,1.37,.021,.008,.021,.785)
# Garment seams track the same interpolated surface as the skinned fabric.
# Reuse named palette materials so the runtime wardrobe remains compatible.
def clothpoint(profile,a,z,offset):
    for q,r in zip(profile,profile[1:]):
        if q[0]<=z<=r[0]:
            t=(z-q[0])/(r[0]-q[0])
            w,d,x,y=[u+(v-u)*t for u,v in zip(q[1:],r[1:])]
            return (x+(w+offset)*cos(a),y+(d+offset)*sin(a),z)
    raise ValueError('point outside tailoring profile')
def seam(j,m,profile,a,zs,r=.002,offset=.002):
    pts=[clothpoint(profile,a,z,offset) for z in zs]
    stroke(j,m,pts,[r*.6]+[r]*(len(pts)-2)+[r*.6],6)
# Rear tailoring seam and waist darts carry the same blend weights as the coat.
seam(bodyweight,mi['Jacket'],body,pi/2,[.885,.96,1.06,1.19,1.28,1.37,1.45],.0023)
for s,n in [(-1,'L'),(1,'R')]:
    g='fore'+n;a='arm'+n;f='foot'+n;x=s*.118
    # Darts and hem welt, tucked into the jacket surface.
    seam(bodyweight,mi['Jacket'],body,pi/2+s*.53,[.90,1.0,1.10,1.20,1.31,1.39],.0022)
    seam(bodyweight,mi['Lapel'],body,0 if s>0 else pi,[.885,.94,1.03,1.12],.0018)
    # Surface-fit lapel edge and folded collar leaf.
    pts=[frontpoint(body,s*x,z,.013) for x,z in [(.075,1.515),(.091,1.466),
        (.105,1.418),(.077,1.344),(.050,1.271),(.010,1.185)]]
    stroke(S,mi['Lapel'],pts,[.001,.0016,.0017,.0015,.0014,.0007],6)
    quad(S,mi['Shirt'],body,[(s*.022,1.523,.029),(s*.069,1.521,.018),
        (s*.077,1.482,.012),(s*.049,1.451,.015)],6)
    # Pocket welt follows the coat curve rather than projecting from it.
    pts=[frontpoint(body,s*x,1.083+.002*sin(i*pi/5),.009) for i,x in enumerate([.1,.114,.128,.142,.156,.17])]
    stroke(S,mi['Lapel'],pts,[.001,.002,.002,.002,.002,.001],6)
    # Side seams bend with the joints, and the sleeve has a subtle folded cuff.
    side=0 if s>0 else pi
    seam(blend('shin'+n,'thigh'+n,.524,.16),mi['Trousers'],legs[n],side,
         [.103,.17,.26,.39,.478,.504,.559,.64,.731,.83,.92,.974],.0019,.0018)
    seam(blend(g,a,1.129,.144),mi['Jacket'],sleeves[n],side,
         [.872,.91,1.0,1.105,1.143,1.18,1.27,1.36,1.44,1.477],.002,.0018)
    band(g,mi['Jacket'],s*.324,-.042,.877,.058,.061,.017)
    for k in range(2):
        oval(g,mi['Detail'],s*.382,-.038,.885+k*.014,.004,.005,.004,8)
    # Sole welt and a fitted toe seam, upper stitched across existing shoe;
    # preserve the original lowest point and foot pivots.
    band(f,mi['Detail'],x,-.045,.032,.076,.15,.032)
    stroke(f,mi['Detail'],[(x-.049,-.158,.073),(x-.026,-.181,.075),
          (x,-.193,.076),(x+.026,-.181,.075),(x+.049,-.158,.073)],
          [.0014,.0018,.0018,.0018,.0014],6)
    for k in range(3):
        box(f,mi['Detail'],x,-.126+k*.018,.102+k*.012,.055,.008,.005)
export('citizen')
