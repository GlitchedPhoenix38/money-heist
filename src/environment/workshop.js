import {workshop as d} from './workshop-layout.js'
// Original industrial-inspired artwork and public studio, no functional
// manufacturing machinery. Shared static geometry and physical colliders.
export function copperWorks(b){
 const {zone,m,box,solid,put,cyl,ball,sign,shadow,physics}=b,s=d.studio,mid=(a,b)=>(a+b)/2
 const rust=m.p(0x985d46,.66,.18),steel=m.p(0x41525a,.58,.22),slate=m.p(0x363f45,.69,.09),copper=m.bronze
 zone('workshop')
 physics.box(mid(d.west,d.east),.004,mid(d.far,d.near),d.east-d.west,.03,d.near-d.far)
 for(let x=d.west+1;x<d.east;x+=2)for(let z=d.far+.75;z<d.near;z+=1.5)
  box((Math.round(x+z)%4===0)?steel:m.stone,x,.005,z,1.98,.027,1.48)
 const wall=(x,z,w,l,h=2.8)=>{solid(rust,x,h/2,z,w,h,l);box(steel,x,h-.05,z,w+.04,.1,l+.04)}
 wall(d.west+.15,mid(d.far,d.near),.3,d.near-d.far)
 for(const z of [d.far+.15,d.near-.15])wall(mid(d.west,d.east),z,d.east-d.west,.3)
 for(const [a,b] of [[d.far,d.gateFar],[d.gateNear,d.near]])wall(d.east-.15,mid(a,b),.3,b-a)
 // Original sculptural courtyard objects and roof monitors.
 for(const z of [-6.7,-.6]){
   solid(slate,-42.3,.45,z,2.2,.9,.8)
   for(let i=0;i<5;i++)box(i%2?copper:steel,-43.05+i*.4,1.12+.07*i,z,.35,.63+.1*i,.48,0,0,.1*i)
   shadow(-42.3,0,z,2.9,1.4)
 }
 const xc=mid(s.west,s.east),zc=mid(s.far,s.near),h=4.8,a=s.door-s.opening/2,bound=s.door+s.opening/2
 wall(s.west+.16,zc,.32,s.near-s.far,h)
 for(const z of [s.far+.16,s.near-.16])wall(xc,z,s.east-s.west,.32,h)
 for(const [lo,hi] of [[s.far,a],[bound,s.near]])wall(s.east-.16,mid(lo,hi),.32,hi-lo,h)
 solid(steel,s.east-.16,3.85,s.door,.32,1.9,s.opening)
 sign('C O P P E R   W O R K S',s.east+.035,3.65,s.door,2.95,.31,Math.PI/2)
 solid(slate,xc,4.87,zc,s.east-s.west+.3,.14,s.near-s.far+.3)
 for(let i=0;i<3;i++){
   const x=s.west+1.4+i*2.5
   box(steel,x,5.33,zc,1.2,.85,5.8)
   box(m.glass,x+.63,5.34,zc,.07,.66,5.55)
   box(copper,x,5.8,zc,1.4,.11,6)
 }
 for(let z=-7.4;z<-.5;z+=1.15){
   for(const x of [s.west+.36,s.east-.36])box(copper,x,.12,z,.05,.2,1.1)
   box(steel,xc,.035,z,7.3,.02,.07)
 }
 // Abstract press-inspired sculpture sits on an inert display plinth.
 solid(slate,-50.6,.6,-5.6,3.0,1.2,1.7)
 box(copper,-50.6,1.25,-5.6,3.15,.11,1.83)
 for(const x of [-51.5,-49.7]){
   box(steel,x,2.02,-5.6,.19,1.5,1.35)
   put(cyl,copper,x,2.1,-5.6,.65,.18,.65,0,0,Math.PI/2)
 }
 box(steel,-50.6,2.68,-5.6,2.2,.22,1.4)
 for(let i=0;i<6;i++)box(i%2?rust:copper,-51.6+i*.4,1.43,-5.6,.29,.2,.95)
 // Illustrated print frames, original pattern and high warm light strips.
 for(const x of [-51.4,-49.0,-46.65]){
   box(copper,x,2.45,s.far+.35,2.05,1.71,.1)
   box(slate,x,2.45,s.far+.42,1.91,1.55,.05)
   for(let i=0;i<6;i++)box(i%2?rust:m.ivory,x-.7+i*.28,2.15+.16*(i%3),s.far+.456,.17,.69,.015)
   box(m.warm,x,3.33,s.far+.43,1.7,.045,.075)
   box(steel,x,4.58,zc,.16,.14,5.8)
   box(m.warm,x,4.47,zc,.07,.055,3.5)
 }
 for(const z of [-6.6,-.66]){solid(steel,-46.25,.45,z,.8,.9,1.0);box(copper,-46.25,.92,z,.89,.08,1.08)}
}
