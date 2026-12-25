import {eclipseChamber} from './eclipse-layout.js'
import {architect as d} from './architect-layout.js'
// Original fictional research art: static prism, constellation relief and
// scholarly panels. All physical geometry is an ordinary public exhibit.
export function architectAnnex(b){
 const {zone,m,box,solid,put,cyl,ball,sign}=b,l=d.lab,mid=(a,b)=>(a+b)/2
 const blue=m.p(0x324965,.63,.17),white=m.p(0xc2c5b3,.58,.08),indigo=m.p(0x353453,.63,.18),aqua=m.p(0x70b8bd,.38,.27),brass=m.bronze
 zone('gallery')
 const floor=(x,z,w,len)=>{solid(indigo,x,-4.66,z,w,.32,len);solid(m.black,x,-.16,z,w,.32,len)}
 const wall=(x,z,w,len)=>{solid(blue,x,-2.25,z,w,4.5,len);box(brass,x,-4.29,z,w+.04,.08,len+.04);box(brass,x,-.5,z,w+.04,.1,len+.04)}
 floor(mid(d.entry,l.east),mid(d.gateFar,d.gateNear),d.entry-l.east+.12,d.gateNear-d.gateFar)
 for(const z of [d.gateFar,d.gateNear])wall(mid(d.entry,l.east),z,d.entry-l.east+.12,.19)
 floor(mid(l.west,l.east),mid(l.far,l.near),l.east-l.west,l.near-l.far)
 for(const [a,b] of [[l.far,eclipseChamber.gateFar],[eclipseChamber.gateNear,l.near]])wall(l.west+.1,mid(a,b),.2,b-a)
 for(const z of [l.far+.1,l.near-.1])wall(mid(l.west,l.east),z,l.east-l.west,.2)
 for(const [a,c] of [[l.far,d.gateFar],[d.gateNear,l.near]])wall(l.east-.1,mid(a,c),.2,c-a)
 for(let x=-10.4;x>-22.7;x-=.75){
   for(const z of [-38.6,-36.4])box(m.warm,x,-4.476,z,.57,.026,.065)
   box(brass,x,-4.477,-37.5,.2,.016,.2,Math.PI/4)
 }
 for(let x=-22.5;x<-14;x+=1)for(let z=-41.5;z<-32;z+=1)box((Math.round(x+z)%3)?indigo:blue,x,-4.48,z,.98,.025,.98)
 sign('A R C H I T E C T   /   L A B',-14.13,-.78,-37.5,2.45,.24,Math.PI/2)
 // Abstract prism sculpture on a guarded static platform at the edge.
 solid(indigo,-18.1,-3.91,-40.25,2.8,1.18,1.3)
 box(brass,-18.1,-3.29,-40.25,2.95,.08,1.4)
 for(let i=0;i<6;i++){
   const x=-19.13+i*.42
   put(ball,i%3===0?aqua:i%3===1?white:m.warm,x,-2.87,-40.25,.42,.74+.17*(i%3),.42,0,0,.18)
   box(brass,x,-3.14,-40.25,.38,.1,.38)
 }
 // Constellation relief: original symbols arranged in an abstract pattern.
 box(brass,-22.8,-2.16,-34.45,.12,2.9,2.6)
 box(indigo,-22.68,-2.16,-34.45,.06,2.72,2.42)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const z=-35.28+j*.83,y=-3.12+i*.94
   box(blue,-22.62,y,z,.04,.72,.70)
   if((i+j)%3===0)put(cyl,m.warm,-22.56,y,z,.48,.045,.48,0,0,Math.PI/2)
   else if((i+j)%3===1)put(ball,aqua,-22.56,y,z,.11,.42,.3)
   else box(white,-22.55,y,z,.035,.38,.38,0,0,Math.PI/4)
 }
 // Thin research panels and ceiling light strips maintain a readable path.
 for(const x of [-15.65,-18.7,-21.7])for(const z of [-41.7,-32.3]){
   box(brass,x,-2.2,z,.1,3.8,.1);box(m.warm,x,-2.2,z< -35?z+.09:z-.09,.057,3.1,.035)
 }
 for(const x of [-15.4,-18.4,-21.4]){box(brass,x,-.44,-37,.11,.12,8.6);box(m.warm,x,-.52,-37,.055,.04,5.8)}
}
