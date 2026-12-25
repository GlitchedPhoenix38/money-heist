import {eclipseChamber as d} from './eclipse-layout.js'
// Original light-art installation. Its large, uncluttered, collision-backed
// floor also supports the existing stylized fictional echo encounter.
export function eclipseAnnex(b){
 const {zone,m,box,solid,put,cyl,ball,sign}=b,mid=(a,b)=>(a+b)/2,xc=mid(d.west,d.east),zc=mid(d.far,d.near)
 const violet=m.p(0x34334e,.61,.16),ink=m.p(0x252b3b,.65,.09),blue=m.p(0x43667b,.46,.24),brass=m.bronze
 zone('gallery')
 solid(ink,xc,-4.66,zc,d.east-d.west,.32,d.near-d.far)
 solid(m.black,xc,-.16,zc,d.east-d.west,.32,d.near-d.far)
 const wall=(x,z,w,len)=>{solid(violet,x,-2.25,z,w,4.5,len);box(brass,x,-4.29,z,w+.04,.08,len+.04);box(brass,x,-.5,z,w+.04,.1,len+.04)}
 wall(d.west+.1,zc,.2,d.near-d.far)
 for(const z of [d.far+.1,d.near-.1])wall(xc,z,d.east-d.west,.2)
 for(const [a,c] of [[d.far,d.gateFar],[d.gateNear,d.near]])wall(d.east-.1,mid(a,c),.2,c-a)
 for(let x=d.west+.5;x<d.east;x+=1)for(let z=d.far+.5;z<d.near;z+=1)
   box((Math.round(x+z)%4===0)?violet:ink,x,-4.48,z,.98,.025,.98)
 for(let x=d.west+.8;x<d.east;x+=1.4){
   for(const z of [d.far+.26,d.near-.26]){
     box(brass,x,-2.25,z,.12,3.8,.08)
     box(m.warm,x,-2.25,z<zc?z+.06:z-.06,.058,3.15,.035)
   }
 }
 for(let z=d.far+.85;z<d.near;z+=1.7){
   box(brass,d.west+.24,-2.25,z,.12,3.8,.09)
   box(m.warm,d.west+.31,-2.25,z,.035,3.15,.058)
 }
 for(const x of [xc-4,xc,xc+4]){
   box(brass,x,-.45,zc,.12,.09,12.4)
   box(m.warm,x,-.53,zc,.065,.035,10.8)
 }
 // Wall-mounted original eclipse sculpture, no central collision.
 put(cyl,brass,d.west+.26,-2.25,zc,3.0,.10,3.0,0,0,Math.PI/2)
 put(cyl,m.warm,d.west+.34,-2.25,zc,2.76,.08,2.76,0,0,Math.PI/2)
 put(cyl,ink,d.west+.4,-2.25,zc,2.42,.1,2.42,0,0,Math.PI/2)
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   put(ball,blue,d.west+.47,-2.25+1.42*Math.sin(a),zc+1.42*Math.cos(a),.055,.12,.12)
 }
 sign('E C L I P S E   /   L I G H T',d.east-.24,-.78,-37.5,2.45,.24,-Math.PI/2)
 for(let x=d.east-.5;x>d.west+.5;x-=.7)for(const z of [-38.6,-36.4])box(m.warm,x,-4.476,z,.58,.028,.065)
}
