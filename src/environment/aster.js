import {aster} from './aster-layout.js'

// New original Art Deco civic courtyard and public clock exhibition. Existing
// west-side asphalt supports the district; all walls and obstacles have
// matching colliders. No seeded random calls, lights, textures or external art.
export function asterCourt(b){
 const {zone,m,box,solid,put,cyl,ball,round,shadow,sign,physics}=b
 const {west,east,near,far,hall:h}=aster
 const mid=(a,b)=>(a+b)/2
 const mineral={map:m.stone.map,normalMap:m.stone.normalMap,roughnessMap:m.stone.roughnessMap}
 const teal=m.p(0x466b67,.64,.12,mineral),enamel=m.p(0x254247,.36,.29)
 const clay=m.p(0xb48469,.67,.02,mineral),sand=m.p(0xd1bd9c,.72,.01,mineral)
 const deep=m.p(0x66483d,.72,.04,mineral),base=m.p(0x405055,.69,.12,mineral)
 zone('aster')

 // A continuous flush stone court. Narrow joints and brass borders mark
 // the transition from the old pavement with a shallow walkable seam.
 physics.box(mid(west,east),.004,mid(far,near),east-west,.03,near-far)
 for(let x=west+1;x<east;x+=2)for(let z=far+1;z<near;z+=2)
   box((Math.round(x+z)%4===0)?sand:m.stone,x,.005,z,1.985,.027,1.985)
 for(const z of [far+.33,near-.33]){
   box(base,mid(west,east),.022,z,east-west-.32,.015,.34)
   box(m.bronze,mid(west,east),.032,z,east-west-.32,.012,.045)
 }
 // Three visible perimeter walls replace the old invisible west boundary
 // only inside the new extension. A terrace-side view stays open to Meridian.
 for(const z of [far,near]){
   solid(teal,mid(west,east),1.52,z,east-west,3.04,.28)
   box(m.stone,mid(west,east),.16,z,east-west,.32,.34)
   box(m.bronze,mid(west,east),3.04,z,east-west,.09,.42)
   for(let x=west+1;x<east;x+=2.7){
     box(m.onyx,x,1.62,z+(z===far?.16:-.16),.21,2.65,.12)
     box(clay,x+.52,1.72,z+(z===far?.16:-.16),.65,2.17,.035)
     for(const y of [.68,2.72])
       box(m.bronze,x+.52,y,z+(z===far?.192:-.192),.68,.045,.035)
   }
 }
 solid(teal,west,1.65,mid(far,near),.3,3.3,near-far)
 box(m.bronze,west,3.3,mid(far,near),.42,.105,near-far)
 // Open gate: columns stand clear of the central route. The label faces
 // the original street; the new walking surface extends west of the gate.
 for(const z of [-22.1,-13.9]){
   solid(base,east-.17,1.75,z,.46,3.5,.48)
   box(clay,east-.17,1.77,z,.49,2.65,.51)
   box(m.bronze,east-.17,3.05,z,.56,.115,.58)
   box(m.stone,east-.17,.14,z,.66,.28,.7)
   for(const d of [-.12,0,.12])
     box(m.bronze,east+.09,1.74,z+d,.042,2.38,.041)
 }
 solid(teal,east-.17,3.36,-18,.48,.54,8.7)
 box(m.bronze,east+.09,3.05,-18,.055,.065,8.7)
 box(base,east+.09,3.36,-18,.045,.42,7.9)
 sign('A S T E R   C O U R T',east+.125,3.36,-18,6.05,.3,Math.PI/2,'#ffe1ac')
 for(const z of [-21.6,-14.4])for(let i=0;i<3;i++)
   box(m.bronze,east+.137,3.36,z+(i-1)*.056,.03,.22-.044*Math.abs(i-1),.023)
 // Repeated brass tiles create a clearly readable straight approach.
 for(const z of [-19.65,-16.35])box(m.bronze,-41.1,.037,z,6.15,.014,.045)
 for(let x=-38.6;x>-44;x-=.75)for(const z of [-19.42,-16.58])
   box(enamel,x,.03,z,.18,.02,.18,Math.PI/4)

 // An ornamental almanac on the north edge of the public court.
 const almanacX=-41.25,almanacZ=-25.14
 solid(base,almanacX,.88,almanacZ,3.28,1.76,.48)
 box(m.bronze,almanacX,1.98,almanacZ,3.42,.35,.37)
 box(m.wood,almanacX,1.26,almanacZ+.258,3.07,1.31,.085)
 box(enamel,almanacX,1.26,almanacZ+.308,2.96,1.15,.034)
 for(const x of [almanacX-1.56,almanacX+1.56])
   box(m.bronze,x,1.22,almanacZ+.31,.044,1.35,.055)
 box(m.bronze,almanacX,.56,almanacZ+.27,3.16,.058,.055)
 box(m.stone,almanacX,.15,almanacZ+.02,3.36,.31,.56)
 for(let i=0;i<4;i++){
   const x=almanacX+(i-1.5)*.72
   put(cyl,m.bronze,x,1.42,almanacZ+.354,.52,.045,.52,0,Math.PI/2)
   put(cyl,teal,x,1.42,almanacZ+.387,.44,.04,.44,0,Math.PI/2)
   const petals=[6,8,5,4][i]
   for(let j=0;j<petals;j++){
     const a=Math.PI*2*j/petals
     box(i===2?clay:i===0?m.ivory:m.bronze,x+Math.sin(a)*.105,1.42+Math.cos(a)*.105,almanacZ+.415,i===0?.024:.055,i===3?.15:.17,.026,0,0,-a)
   }
   put(ball,i===2?clay:m.bronze,x,1.42,almanacZ+.44,.075,.075,.045)
 }
 sign('THE SEASONS',almanacX,1.98,almanacZ+.205,2.5,.25,0,'#30272a')
 sign('COURTYARD ALMANAC',almanacX,.88,almanacZ+.355,2.75,.2)
 // Seating and tall original geometric planters on the south side.
 solid(m.onyx,-41.25,.29,-11.8,3.4,.58,.74)
 box(m.wood,-41.25,.64,-11.8,3.55,.13,.85)
 box(m.wood,-41.25,.94,-11.47,3.55,.53,.14)
 for(const x of [-42.75,-39.75])box(m.bronze,x,.73,-11.5,.065,.75,.21)
 for(const [x,z] of [[-39.0,-24.1],[-43.45,-12.3]]){
   solid(enamel,x,.39,z,.77,.78,.77)
   box(m.bronze,x,.81,z,.84,.085,.84)
   for(let i=0;i<16;i++){
     const a=i*2.4,r=.13+(i%4)*.058
     put(ball,i%3?m.leaf:teal,x+Math.sin(a)*r,1.06+(i%4)*.13,z+Math.cos(a)*r,.19,.7-(i%3)*.08,.12,a,.24+(i%3)*.16,(i%2?.42:-.42))
   }
 }
 shadow(-41.25,0,-11.8,3.9,1.6)

 // The hall is a real interior: wide walk-in entrance, tall side windows,
 // masonry sill, an open skylight strip, and an uninterrupted central aisle.
 const cx=mid(h.west,h.east),cz=h.door,span=h.near-h.far,roomWidth=h.east-h.west
 physics.box(cx,.034,cz,roomWidth-.16,.06,span-.16)
 box(base,cx,.033,cz,roomWidth-.16,.027,span-.16)
 for(let x=h.west+.6;x<h.east-.35;x+=.84)for(let z=h.far+.59;z<h.near-.35;z+=.84)
   box(Math.abs(z-cz)<1.4?sand:(Math.round((x+z)*1.2)%3===0?clay:m.stone),x,.053,z,.82,.023,.82)
 for(const z of [cz-1.43,cz+1.43])box(m.bronze,cx,.072,z,roomWidth-.28,.014,.055)
 solid(teal,h.west,2.28,cz,.34,4.56,span)
 box(m.wood,h.west+.204,1.21,cz,.06,2.42,span-.5)
 box(m.bronze,h.west+.245,2.45,cz,.06,.08,span-.45)
 for(const [a,c] of [[h.far,cz-h.opening/2],[cz+h.opening/2,h.near]]){
   const z=mid(a,c),len=c-a
   solid(teal,h.east,2.25,z,.32,4.5,len)
   box(base,h.east+.178,.45,z,.07,.82,len-.07)
   box(m.bronze,h.east+.23,.86,z,.055,.06,len-.12)
   box(clay,h.east+.18,2.25,z,.055,2.65,len-.33)
   for(const u of [-1.05,1.05]){
     const v=z+u
     box(base,h.east+.215,2.27,v,.045,2.55,1.68)
     box(enamel,h.east+.246,2.27,v,.035,2.29,1.43)
     for(const w of [-.7,.7])box(m.bronze,h.east+.28,2.27,v+w,.035,2.29,.035)
     for(const y of [1.125,3.415])box(m.bronze,h.east+.28,y,v,.035,.043,1.43)
     put(cyl,m.bronze,h.east+.29,2.75,v,.64,.035,.64,0,0,Math.PI/2)
     put(cyl,enamel,h.east+.32,2.75,v,.53,.035,.53,0,0,Math.PI/2)
     for(let j=0;j<7;j++){
       const a=(j-3)*.22
       box(m.bronze,h.east+.324,1.65+Math.cos(a)*.43,v+Math.sin(a)*.43,.03,.63,.042,0,a)
     }
   }
   for(const v of [z-len/2+.13,z+len/2-.13]){
     box(m.stone,h.east+.225,2.16,v,.14,3.1,.22)
     box(m.bronze,h.east+.307,3.71,v,.05,.075,.28)
   }
   box(m.stone,h.east+.21,3.67,z,.12,.19,len-.1)
 }
 solid(teal,h.east,3.96,cz,.36,1.04,h.opening)
 box(m.bronze,h.east+.215,3.42,cz,.075,.12,h.opening+.18)
 box(base,h.east+.21,3.96,cz,.075,.64,h.opening+.19)
 box(m.bronze,h.east+.252,4.29,cz,.055,.042,h.opening+.19)
 sign('HOUSE OF HOURS',h.east+.26,3.96,cz,3.15,.35,Math.PI/2)
 for(const z of [cz-h.opening/2-.08,cz+h.opening/2+.08]){
   box(m.bronze,h.east+.2,1.7,z,.08,3.4,.085)
   box(m.stone,h.east+.19,.19,z,.16,.37,.25)
 }
 box(teal,h.east,4.78,cz,.45,.38,4.2)
 box(base,h.east,5.06,cz,.43,.25,3.27)
 box(m.bronze,h.east+.25,5.06,cz,.075,.065,3.27)
 for(const z of [h.far,h.near]){
   solid(base,cx,.51,z,roomWidth,1.02,.31)
   // Window glazing is drawn separately; an invisible collider represents
   // the full glass surface, preventing clipping through the facade.
   physics.box(cx,2.53,z,roomWidth,3.02,.18)
   box(m.glass,cx,2.54,z,roomWidth-.18,2.98,.105)
   solid(teal,cx,4.25,z,roomWidth,.53,.31)
   box(m.bronze,cx,1.07,z,roomWidth,.095,.37)
   box(m.bronze,cx,4.0,z,roomWidth,.09,.36)
   for(let x=h.west+.7;x<h.east-.35;x+=1.2){
     box(teal,x,2.53,z,.14,3,.27)
     box(m.bronze,x,2.54,z+(z===h.far?.15:-.15),.048,2.94,.048)
   }
 }
 // Two shed roof wings and an open central clerestory rhythm. Keeps direct
 // daylight on the exhibition and does not add new dynamic light slots.
 for(const z of [cz-4.6,cz+4.6]){
   solid(teal,cx,4.57,z,roomWidth+.46,.22,4.7)
   box(m.bronze,cx,4.71,z,roomWidth+.58,.09,4.82)
   for(let i=0;i<5;i++)
     box(m.onyx,cx,4.74,z+(i-2)*.82,roomWidth+.36,.065,.09)
 }
 for(let x=h.west+.4;x<h.east+.1;x+=1.43){
   box(base,x,4.49,cz,.19,.25,4.8)
   box(m.bronze,x,4.345,cz,.075,.033,4.78)
 }
 box(m.bronze,cx,4.54,cz,roomWidth+.18,.08,.15)
 // Low display tables follow the window edges, leaving a 4.5m aisle.
 for(const z of [cz-4.65,cz+4.65]){
   solid(m.wood,cx,.57,z,4.9,1.14,1.03)
   box(base,cx,1.17,z,5.05,.13,1.15)
   const face=z+(z<cz?.526:-.526)
   box(m.bronze,cx,.21,face,4.89,.06,.051)
   for(let i=0;i<5;i++){
     const x=cx+(i-2)*.92
     box(deep,x,.67,face,.77,.71,.045)
     box(m.bronze,x,.89,face+(z<cz?.035:-.035),.23,.045,.055)
     put(cyl,m.bronze,x,1.31,z,.48,.14,.48)
     // Each piece has a distinct original miniature silhouette.
     if(i===0||i===4){
       put(cyl,enamel,x,1.72,z,.59,.12,.59,0,Math.PI/2)
       put(cyl,m.bronze,x,1.72,z+(z<cz?.081:-.081),.48,.05,.48,0,Math.PI/2)
       put(cyl,deep,x,1.72,z+(z<cz?.115:-.115),.39,.05,.39,0,Math.PI/2)
       put(ball,m.gold,x,1.72,z+(z<cz?.15:-.15),.09,.09,.09)
     }else if(i===1||i===3){
       put(cyl,m.bronze,x,1.44,z,.31,.13,.31)
       put(cyl,m.bronze,x,1.98,z,.31,.12,.31)
       for(const d of [-.145,.145])box(enamel,x+d,1.71,z,.035,.48,.035)
       put(ball,deep,x,1.63,z,.22,.23,.22)
       put(ball,sand,x,1.86,z,.22,.25,.22)
     }else{
       for(const d of [-.17,.17])put(cyl,deep,x+d,1.54,z,.24,.35,.24)
       put(cyl,m.bronze,x,1.85,z,.42,.16,.42)
       put(ball,enamel,x,2.01,z,.35,.35,.35)
     }
   }
   shadow(cx,0,z,5.5,1.7)
 }
 // Framed Deco fans on both sides are subordinate to the civic dial.
 for(const z of [cz-3.95,cz+3.95]){
   box(base,h.west+.272,2.39,z,.065,3.36,2.92)
   box(teal,h.west+.318,2.39,z,.045,3.16,2.71)
   for(const u of [-1.34,1.34])box(m.bronze,h.west+.35,2.39,z+u,.035,3.18,.05)
   for(const y of [.81,3.97])box(m.bronze,h.west+.35,y,z,.035,.055,2.72)
   put(cyl,m.bronze,h.west+.36,1.6,z,.6,.055,.6,0,0,Math.PI/2)
   put(cyl,enamel,h.west+.40,1.6,z,.48,.04,.48,0,0,Math.PI/2)
   for(let j=-5;j<=5;j++){
     const a=j*.103,len=1.52-Math.abs(j)*.075
     box(m.bronze,h.west+.388,1.65+Math.cos(a)*len/2,z+Math.sin(a)*len/2,.034,len,.034,0,a)
   }
   for(let j=-3;j<=3;j++)box(clay,h.west+.38,3.26,z+j*.28,.037,.6-.07*Math.abs(j),.14,0,0)
 }
 // Focal exhibit: an original civic time dial, layered brass and enamel.
 // Cylinder axes face east into the approach, not a functional mechanism.
 const dialX=h.west+.39,dy=2.56,dz=cz
 solid(base,h.west+.64,.35,dz,1.02,.7,3.52)
 box(m.bronze,h.west+.66,.73,dz,1.08,.11,3.62)
 for(const [radius,mat,offset] of [[3.52,m.onyx,0],[3.39,m.bronze,.085],[3.22,enamel,.159],[2.04,m.bronze,.215],[1.92,teal,.267],[.8,m.bronze,.32],[.64,deep,.36]])
   put(cyl,mat,dialX+offset,dy,dz,radius,.13,radius,0,0,Math.PI/2)
 for(let i=0;i<48;i++){
   const a=i*Math.PI/24,major=i%4===0,r=major?1.31:1.43
   box(major?m.bronze:sand,dialX+.244,dy+Math.cos(a)*r,dz+Math.sin(a)*r,.032,major?.37:.12,major?.09:.035,0,a)
 }
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   box(i%2?clay:m.bronze,dialX+.365,dy+Math.cos(a)*.65,dz+Math.sin(a)*.65,.044,.44,.095,0,a)
 }
 box(m.bronze,dialX+.44,dy+.39,dz-.25,.055,.87,.088,0,-.62)
 box(m.bronze,dialX+.46,dy-.07,dz+.29,.055,.59,.10,0,1.8)
 put(ball,m.gold,dialX+.51,dy,dz,.16,.16,.16)
 box(m.wood,h.west+1.17,.37,dz,.055,.44,2.95)
 sign('MERIDIAN  /  CIVIC TIME',h.west+1.205,.37,dz,2.7,.2,Math.PI/2)
}
