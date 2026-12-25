import {masquerade as d} from './masquerade-layout.js'
// Original Art Deco residential reception; all permanent walls/furniture
// collide through the shared builder. No exterior dependency or real venue.
export function roseCourt(b){
 const {zone,m,box,solid,put,cyl,ball,sign,shadow,physics}=b
 const s=d.salon,mid=(a,b)=>(a+b)/2,xc=mid(s.west,s.east),zc=mid(s.far,s.near)
 const ivory=m.p(0xd4c2a1,.65,.08),rose=m.p(0x75424b,.55,.13),wine=m.p(0x4d2935,.64,.03)
 const sage=m.p(0x53696b,.52,.18),brass=m.bronze,stone=m.stone
 zone('masquerade')
 physics.box(mid(d.west,d.east),.004,mid(d.far,d.near),d.east-d.west,.03,d.near-d.far)
 for(let x=d.west+1;x<d.east;x+=2)for(let z=d.far+.75;z<d.near;z+=1.5)
   box((Math.round(x+z)%4===0)?stone:ivory,x,.005,z,1.98,.027,1.48)
 // Low decorative exterior enclosure with fully open public entrance.
 const wall=(x,z,w,l,h=2.8)=>{solid(rose,x,h/2,z,w,h,l);box(brass,x,h-.06,z,w+.055,.11,l+.055)}
 wall(d.west+.15,mid(d.far,d.near),.3,d.near-d.far)
 for(const z of [d.far+.15,d.near-.15])wall(mid(d.west,d.east),z,d.east-d.west,.3)
 for(const [a,b] of [[d.far,d.gateFar],[d.gateNear,d.near]])wall(d.east-.15,mid(a,b),.3,b-a)
 // Courtyard invitation panel and flanking rose planters preserve the aisle.
 for(const z of [4.65,12.4]){
   solid(wine,-42.4,.36,z,2.2,.72,1.2);box(brass,-42.4,.73,z,2.26,.08,1.26)
   for(let j=0;j<7;j++)put(ball,j%2?rose:sage,-43.2+j*.26,1.15+.12*(j%3),z,.28,.58,.36)
   shadow(-42.4,0,z,3.1,1.8)
 }
 // Residence reception, wide doorway, architectural trim and shallow roof.
 const h=4.4,doorA=s.door-s.opening/2,doorB=s.door+s.opening/2
 wall(s.west+.16,zc,.32,s.near-s.far,h)
 for(const z of [s.far+.16,s.near-.16])wall(xc,z,s.east-s.west,.32,h)
 for(const [a,b] of [[s.far,doorA],[doorB,s.near]])wall(s.east-.16,mid(a,b),.32,b-a,h)
 solid(wine,s.east-.16,3.7,s.door,.32,1.4,s.opening)
 solid(stone,xc,4.48,zc,s.east-s.west+.3,.16,s.near-s.far+.3)
 for(const z of [doorA+.04,doorB-.04]){
   box(ivory,s.east+.02,1.63,z,.36,3.26,.28)
   box(brass,s.east+.03,3.24,z,.47,.14,.38)
 }
 sign('R O S E   S A L O N',s.east+.035,3.75,s.door,2.85,.34,Math.PI/2)
 // Dark rose floor and metallic diamond inlays on the clear interior aisle.
 for(let x=s.west+.75;x<s.east;x+=1.5)for(let z=s.far+.75;z<s.near;z+=1.5)
   box((Math.round(x+z)%2)?wine:rose,x,.033,z,1.485,.018,1.485)
 for(let z=4.7;z<15;z+=1.6){
   box(brass,xc,.052,z,.66,.012,.66,Math.PI/4)
   for(const x of [s.west+.3,s.east-.3])box(brass,x,.18,z,.045,.35,1.45)
 }
 // Display stands at the edges of the aisle, ceremonial masks, and framed
 // abstract portraits. Geometry is deliberately original and recognizable.
 for(const z of [5.1,10.4,14.8]){
   solid(wine,s.west+.85,.53,z,1.05,1.06,1.35)
   box(brass,s.west+.85,1.08,z,1.12,.07,1.42)
   for(const dz of [-.3,.3]){
     put(ball,dz<0?ivory:rose,s.west+.85,1.49,z+dz,.21,.42,.33,0,0,.2)
     box(brass,s.west+.85,1.34,z+dz,.045,.19,.04)
   }
   box(brass,s.west+.345,2.6,z,.11,1.65,2.11)
   box(sage,s.west+.407,2.6,z,.045,1.49,1.95)
   for(let i=0;i<4;i++)box(i%2?rose:ivory,s.west+.44,2.05+.32*i,z-.42+.28*i,.025,.24,.61)
 }
 for(const z of [5.5,9.5,13.5]){
   put(cyl,brass,xc,4.13,z,.78,.12,.78)
   for(let j=0;j<6;j++){
     const a=j*Math.PI/3
     put(ball,m.warm,xc+Math.cos(a)*.28,3.98,z+Math.sin(a)*.28,.15,.2,.15)
   }
 }
}
