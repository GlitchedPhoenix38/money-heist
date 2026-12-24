import {dawnwater as d} from './dawnwater-layout.js'

// An original outdoor river garden with a shallow ornamental basin and
// a barrel-vaulted glass pavilion. No water mechanics or new lighting.
export function dawnwaterWalk(b){
 const {zone,m,box,solid,put,cyl,ball,round,shadow,sign,physics}=b
 const mid=(a,b)=>(a+b)/2
 const mineral={map:m.stone.map,normalMap:m.stone.normalMap,roughnessMap:m.stone.roughnessMap}
 const limestone=m.p(0xc8c7ac,.72,.02,mineral),verdigris=m.p(0x46776f,.56,.22,mineral)
 const slate=m.p(0x42596a,.62,.15,mineral),blue=m.p(0x457d91,.31,.32),aqua=m.p(0x77bcb3,.34,.19)
 const water=m.p(0x296277,.16,.48),leaf=m.p(0x547947,.73),lightLeaf=m.p(0x789650,.72)
 const bronze=m.bronze,trim=m.steel
 zone('dawnwater')
 // The original street ground already spans this extension; the new paved
 // slab is thin and has a corresponding autostep-compatible collider.
 physics.box(mid(d.west,d.east),.004,mid(d.far,d.near),d.east-d.west,.03,d.near-d.far)
 for(let i=0;i<8;i++)for(let j=0;j<10;j++){
   const x=d.west+1+i*2,z=d.far+.75+j*1.5
   box((i+j)%5===0?m.stone:limestone,x,.005,z,1.982,.027,1.486)
 }
 // A blue inlaid meander replaces the west district's straight brass aisle.
 for(const [x,z,w,h] of [[40.1,7.75,3.95,.22],[41.95,10.75,.22,6.15],[43.65,13.8,3.5,.22]]){
   box(slate,x,.027,z,w,.018,h)
   box(bronze,x,.041,z,w>.3?w:.035,.011,h>.3?h:.035)
 }
 function wall(x,z,w,depth,vertical){
   solid(slate,x,1.25,z,w,2.5,depth)
   box(limestone,x,.25,z,w+.05,.5,depth+.05)
   box(verdigris,x,2.53,z,w+.13,.13,depth+.13)
   const len=vertical?depth:w,count=Math.floor(len/2.35)
   for(let i=0;i<count;i++){
     const u=(i-(count-1)/2)*2.35
     const px=vertical?x-.16:x+u,pz=vertical?z+u:z+(z===d.far?.16:-.16)
     box(limestone,px,1.4,pz,vertical?.13:.32,1.8,vertical?.32:.13)
     box(bronze,px,2.32,pz,vertical?.16:.44,.07,vertical?.44:.16)
   }
 }
 wall(mid(d.west,d.east),d.far,d.east-d.west,.28,false)
 wall(mid(d.west,d.east),d.near,d.east-d.west,.28,false)
 wall(d.east,mid(d.far,d.near),.3,d.near-d.far,true)
 // Align visible small return walls to the retained old east boundary.
 for(const [a,c] of [[d.far,d.gateFar],[d.gateNear,d.near]]){
   box(slate,d.west+.11,1.15,mid(a,c),.21,2.3,c-a)
   box(limestone,d.west+.12,2.35,mid(a,c),.28,.14,c-a)
 }
 for(const z of [4.27,11.23]){
   solid(limestone,d.west+.23,1.63,z,.46,3.26,.5)
   for(const y of [.2,2.82,3.12])box(verdigris,d.west+.23,y,z,.53,.12,.58)
 }
 solid(verdigris,d.west+.22,3.12,7.75,.52,.4,7.5)
 box(slate,d.west-.061,3.12,7.75,.05,.3,6.9)
 sign('D A W N W A T E R   W A L K',d.west-.10,3.12,7.75,6.36,.27,-Math.PI/2,'#e9dfbd')

 // A deliberately non-traversable, visible raised ornamental basin.
 const bx=47.25,bz=7.6,bw=7.4,bd=5.0
 solid(slate,bx,.35,bz,bw,.7,bd)
 box(water,bx,.716,bz,bw-.56,.035,bd-.56)
 for(const s of [-1,1]){
   const sideZ=bz+s*(bd/2-.12),sideX=bx+s*(bw/2-.12)
   solid(limestone,bx,.35,sideZ,bw,.7,.24)
   solid(limestone,sideX,.35,bz,.24,.7,bd-.48)
   // Upper collision follows a visible open balustrade, allowing the
   // reflective surface and sculpture to read without entering the basin.
   physics.box(bx,1.01,sideZ,bw,.64,.24)
   physics.box(sideX,1.01,bz,.24,.64,bd-.48)
   for(const y of [.72,1.31]){
     box(verdigris,bx,y,sideZ,bw+.08,.095,.29)
     box(verdigris,sideX,y,bz,.29,.095,bd-.38)
   }
   for(let i=-5;i<=5;i++){
     const x=bx+i*.63
     box(bronze,x,1.02,sideZ,.048,.57,.048)
     box(blue,x,.36,sideZ+s*.137,.39,.36,.032)
     box(bronze,x,.57,sideZ+s*.155,.41,.028,.026)
   }
   for(let i=-3;i<=3;i++){
     const z=bz+i*.63
     box(bronze,sideX,1.02,z,.048,.57,.048)
     box(blue,sideX+s*.137,.36,z,.032,.36,.39)
     box(bronze,sideX+s*.155,.57,z,.026,.028,.41)
   }
   for(const x of [bx-bw/2+.12,bx+bw/2-.12])
     box(verdigris,x,1.0,sideZ,.15,.68,.15)
 }
 for(let i=0;i<9;i++){
   const z=bz+(i-4)*.42
   for(let j=0;j<8;j++){
     const x=bx+(j-3.5)*.74
     box(i%2?blue:aqua,x+.06*Math.sin(i+j),.746,z+.08*Math.cos(i+j),.64,.012,.09,Math.sin(i+j)*.18)
   }
 }
 for(const [x,z] of [[bx-2.1,bz-.96],[bx+1.75,bz+.95],[bx+2.1,bz-1.2],[bx-1.55,bz+1.33]]){
   put(cyl,verdigris,x,.768,z,.45,.04,.45)
   put(cyl,aqua,x,.795,z,.32,.035,.32)
   put(ball,bronze,x,.85,z,.09,.11,.09)
 }
 // The central abstract river bloom gives the basin a distinctive silhouette.
 put(cyl,slate,bx,1.02,bz,1.35,.59,1.35)
 put(cyl,bronze,bx,1.35,bz,1.45,.12,1.45)
 put(cyl,verdigris,bx,1.88,bz,.16,1.0,.16)
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   put(ball,i%2?bronze:aqua,bx+Math.sin(a)*.47,2.15,bz+Math.cos(a)*.47,.26,1.18,.16,a,-.58,.36)
 }
 put(ball,m.gold,bx,2.77,bz,.34,.34,.34)

 // Planters with individual leaf blades, no RNG changes to the existing
 // city/cast. Reuse shared geometries and materials for batched rendering.
 function planter(x,z,w=1.02){
   solid(verdigris,x,.34,z,w,.68,w)
   box(limestone,x,.71,z,w+.11,.12,w+.11)
   box(m.wood,x,.77,z,w-.14,.055,w-.14)
   for(let i=0;i<15;i++){
     const a=i*2.39,r=.10+(i%5)*.07
     const h=.66+(i%4)*.16
     put(ball,i%3?leaf:lightLeaf,x+Math.sin(a)*r,.82+h*.38,z+Math.cos(a)*r,.19,h,.09,a,.25+(i%3)*.16,i%2?.38:-.38)
   }
   shadow(x,0,z,w*1.8,w*1.8)
 }
 for(const [x,z] of [[39.1,3],[43.6,3.1],[52.5,3.25],[52.9,9.8],[39.2,15.6],[44.6,16.1]])
   planter(x,z)
 // Curved-river tesserae on the north wall; original geometrical artwork.
 const mx=41.15,mz=2.5
 solid(slate,mx,.88,mz,3.0,1.76,.36)
 box(limestone,mx,1.50,mz+.205,2.88,1.12,.075)
 box(bronze,mx,2.08,mz+.264,2.92,.055,.04)
 for(const x of [mx-1.44,mx+1.44])box(bronze,x,1.5,mz+.264,.037,1.14,.04)
 box(verdigris,mx,1.50,mz+.253,2.74,1.01,.045)
 for(let i=0;i<13;i++)for(let j=0;j<4;j++){
   const x=mx+(i-6)*.197,y=1.5+(j-1.5)*.17+.155*Math.sin(i*.54)
   box([blue,aqua,m.ivory,bronze][(i+2*j)%4],x,y,mz+.282,.18,.15,.025)
 }
 box(slate,mx,.77,mz+.23,2.78,.31,.07)
 sign('MERIDIAN RIVER',mx,.77,mz+.28,2.35,.18)

 // A glasshouse with curved ribs, unlike Aster's enclosed rectangular hall.
 const p=d.pavilion,zc=mid(p.far,p.near),r=2.36,spring=2.6
 box(verdigris,mid(p.west,p.east),.033,zc,p.east-p.west,.031,p.near-p.far)
 physics.box(mid(p.west,p.east),.03,zc,p.east-p.west,.06,p.near-p.far)
 for(let i=0;i<9;i++)for(let j=0;j<6;j++)
   box(j===2||j===3?limestone:m.stone,p.west+.42+i*.82,.057,p.far+.43+j*.86,.798,.021,.835)
 const archpoints=Array.from({length:11},(_,i)=>{
   const a=-Math.PI/2+i*Math.PI/10
   return [spring+Math.cos(a)*r,zc+Math.sin(a)*r]
 })
 const xs=[46.23,47.97,49.71,51.45,53.22]
 for(const x of xs){
   for(const z of [zc-r,zc+r]){
     solid(verdigris,x,1.3,z,.19,2.6,.19)
     box(bronze,x,.22,z,.3,.13,.31)
     box(bronze,x,2.54,z,.27,.12,.28)
   }
   for(let i=0;i<archpoints.length-1;i++){
     const [y,z]=archpoints[i],[ny,nz]=archpoints[i+1]
     box(verdigris,x,mid(y,ny),mid(z,nz),.14,Math.hypot(ny-y,nz-z)+.06,.12,0,Math.atan2(nz-z,ny-y))
   }
 }
 for(let i=0;i<archpoints.length-1;i++){
   const [y,z]=archpoints[i],[ny,nz]=archpoints[i+1]
   box(m.glass,mid(xs[0],xs.at(-1)),mid(y,ny),mid(z,nz),xs.at(-1)-xs[0],.055,Math.hypot(ny-y,nz-z),0,Math.atan2(y-ny,nz-z))
 }
 for(const [y,z] of archpoints.filter((_p,i)=>i%2===0))
   box(bronze,mid(xs[0],xs.at(-1)),y,z,xs.at(-1)-xs[0]+.2,.07,.07)
 // Open west entrance and clear central aisle; the side garden troughs
 // and canopy columns are physical, the roof is well above jump reach.
 box(slate,p.west-.02,3.17,zc,.14,.44,3.7)
 sign('GLASSLEAF PAVILION',p.west-.105,3.17,zc,3.35,.29,-Math.PI/2)
 for(const z of [zc-1.91,zc+1.91]){
   solid(verdigris,49.6,.35,z,4.4,.7,.58)
   box(limestone,49.6,.75,z,4.46,.13,.64)
   for(let i=0;i<8;i++){
     const x=47.75+i*.52
     for(let j=0;j<4;j++){
       const a=j*1.57+i*.36
       put(ball,j%2?leaf:lightLeaf,x+Math.cos(a)*.16,1.01+(j%2)*.14,z+Math.sin(a)*.14,.16,.58,.10,a,.45,.32)
     }
   }
 }
 // Brass and colored crystal sculpture, original fantasy botanical art.
 const sx=52.43,sz=zc
 solid(slate,sx,.43,sz,.95,.86,1.92)
 box(bronze,sx,.91,sz,1.03,.1,2.0)
 for(let i=0;i<5;i++){
   const z=sz+(i-2)*.31,h=1.05+.42*(1-Math.abs(i-2)/2)
   put(cyl,bronze,sx,1.13+h*.5,z,.064,h,.064)
   for(let j=0;j<4;j++){
     const a=j*Math.PI/2+i*.53
     put(ball,[aqua,blue,bronze,verdigris][j],sx+Math.sin(a)*.17,1.20+h*.5+j*.18,z+Math.cos(a)*.17,.19,.56,.09,a,.5,.32)
   }
   put(ball,i%2?aqua:m.gold,sx,1.22+h,z,.16,.16,.16)
 }
 sign('GLASSLEAF',sx-.53,.51,sz,1.57,.18,-Math.PI/2)
}
