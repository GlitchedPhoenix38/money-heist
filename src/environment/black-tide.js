import {blackTide as d} from './black-tide-layout.js'
// Original waterfront terminal with a decorative enclosed memory basin.
// Every bank is collision-backed; no swimming, real tide simulation or boats.
export function tideTerminal(b){
 const {zone,m,box,solid,put,cyl,ball,sign,shadow,physics}=b,basin=d.basin,mid=(a,b)=>(a+b)/2
 const navy=m.p(0x284958,.54,.24),sand=m.p(0xbebca6,.66,.06),blue=m.p(0x326b86,.34,.35),aqua=m.p(0x78bab9,.38,.21),steel=m.steel,brass=m.bronze
 zone('blackTide')
 physics.box(mid(d.west,d.east),.004,mid(d.far,d.near),d.east-d.west,.03,d.near-d.far)
 for(let x=d.west+1;x<d.east;x+=2)for(let z=d.far+.75;z<d.near;z+=1.5)
  box((Math.round(x+z)%4===0)?navy:sand,x,.005,z,1.98,.027,1.48)
 const wall=(x,z,w,l,h=2.8)=>{solid(navy,x,h/2,z,w,h,l);box(brass,x,h-.05,z,w+.04,.1,l+.04)}
 wall(d.east-.15,mid(d.far,d.near),.3,d.near-d.far)
 for(const z of [d.far+.15,d.near-.15])wall(mid(d.west,d.east),z,d.east-d.west,.3)
 for(const [a,b] of [[d.far,d.gateFar],[d.gateNear,d.near]])wall(d.west+.15,mid(a,b),.3,b-a)
 // Sealed decorative basin, raised reflective surface and copper parapets.
 const bx=mid(basin.west,basin.east),bz=mid(basin.far,basin.near),bw=basin.east-basin.west,bl=basin.near-basin.far
 solid(navy,bx,.31,bz,bw,.62,bl)
 box(blue,bx,.64,bz,bw-.18,.035,bl-.18)
 for(const z of [basin.far+.1,basin.near-.1])solid(navy,bx,.66,z,bw,1.32,.2)
 for(const x of [basin.west+.1,basin.east-.1])solid(navy,x,.66,bz,.2,1.32,bl)
 for(const z of [basin.far+.1,basin.near-.1]){
   box(brass,bx,1.35,z,bw+.12,.09,.25)
   for(let i=0;i<8;i++)box(steel,basin.west+.45+i*.84,.91,z,.11,.58,.22)
 }
 for(const x of [basin.west+.1,basin.east-.1])box(brass,x,1.35,bz,.25,.09,bl+.14)
 for(let i=0;i<7;i++){
   const z=basin.far+.42+i*.47
   for(let j=0;j<4;j++)box(j%2?aqua:blue,basin.west+.75+j*1.58,.674,z+.06*Math.sin(j+i),1.2,.012,.047,0,0,.02*Math.sin(i))
 }
 // Waterfront canopy and abstract wave sculpture. The courtyard has an
 // unobstructed route between the opening, beacon and near-side quay.
 for(const z of [-6.65,-.6]){wall(40.2,z,.26,.28,3.35);box(steel,40.2,3.4,z,.37,.12,.38)}
 box(steel,40.2,3.47,-3.62,.44,.22,6.3)
 sign('T I D E   T E R M I N A L',39.96,3.45,-3.62,5.6,.32,-Math.PI/2)
 for(const z of [-7.65,-.35]){
   solid(navy,43.6,.38,z,2.0,.76,.8)
   box(brass,43.6,.78,z,2.1,.08,.87)
   for(let i=0;i<5;i++)put(ball,i%2?aqua:blue,42.85+i*.37,1.06+.12*Math.sin(i),z,.32,.53,.31,0,0,.21*Math.sin(i))
   shadow(43.6,0,z,2.7,1.35)
 }
 // Original beacon art outside of the clear marker positions.
 solid(navy,45.3,.54,-5.5,.84,1.08,.84)
 put(cyl,brass,45.3,1.59,-5.5,.44,1.1,.44)
 put(ball,m.warm,45.3,2.23,-5.5,.46,.52,.46)
 put(cyl,brass,45.3,2.58,-5.5,.68,.16,.68)
 // Tall terminal window with simple original sea tiles, no moving controls.
 for(let i=0;i<7;i++){
   const x=46.7+i*.93
   box(brass,x,2.03,.7,.83,1.39,.08)
   box(i%2?blue:aqua,x,2.03,.64,.72,1.29,.05)
   for(let j=0;j<3;j++)box(m.warm,x-.23+j*.23,1.7+.14*Math.sin(j+i),.6,.18,.04,.022)
 }
}
