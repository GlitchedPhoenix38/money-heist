import {belowMeridian as d} from './below-meridian-layout.js'
// Original fantasy gallery annex with continuous floor/ceiling and readable
// warm path inlays. The carriage is a stylized art exhibit, never a vehicle.
export function belowMeridianAnnex(b){
 const {zone,m,box,solid,put,cyl,ball,sign}=b,c=d.chamber,mid=(a,b)=>(a+b)/2
 const teal=m.p(0x24444f,.58,.22),slate=m.p(0x34394a,.66,.08),ivory=m.p(0xb8b8a7,.56,.07),brass=m.bronze
 zone('gallery')
 const floor=(x,z,w,l)=>{solid(slate,x,-4.66,z,w,.32,l);solid(m.black,x,-.16,z,w,.32,l)}
 const wall=(x,z,w,l)=>{solid(teal,x,-2.25,z,w,4.5,l);box(brass,x,-4.29,z,w+.04,.09,l+.04);box(brass,x,-.55,z,w+.04,.1,l+.04)}
 floor(mid(d.entry,c.west),mid(d.gateFar,d.gateNear),c.west-d.entry+.12,d.gateNear-d.gateFar)
 for(const z of [d.gateFar,d.gateNear])wall(mid(d.entry,c.west),z,c.west-d.entry+.12,.19)
 floor(mid(c.west,c.east),mid(c.far,c.near),c.east-c.west,c.near-c.far)
 wall(c.east-.1,mid(c.far,c.near),.2,c.near-c.far)
 for(const z of [c.far+.1,c.near-.1])wall(mid(c.west,c.east),z,c.east-c.west,.2)
 for(const [a,b] of [[c.far,d.gateFar],[d.gateNear,c.near]])wall(c.west+.1,mid(a,b),.2,b-a)
 // Bright inlays outline the walkable route without dynamic light slots.
 for(let x=10.4;x<22.7;x+=.75){
   for(const z of [-33.6,-31.4])box(m.warm,x,-4.476,z,.58,.028,.065)
   box(brass,x,-4.477,-32.5,.18,.015,.18,Math.PI/4)
 }
 for(let z=-37;z<-29;z+=1.3){
   for(let x=14.5;x<23;x+=1.3)box((Math.round(x+z)%3)?slate:teal,x,-4.48,z,1.27,.023,1.27)
 }
 sign('M E M O R Y   T E R M I N U S',14.13,-.78,-32.5,2.4,.24,-Math.PI/2)
 // Transit-memory art, a relief of an impossible carriage sculpted against
 // the back wall. No real doors, controls, rail infrastructure or mechanism.
 box(brass,18.1,-2.25,-37.83,6.75,2.85,.16)
 box(slate,18.1,-2.25,-37.73,6.54,2.68,.08)
 box(teal,18.1,-2.31,-37.64,5.2,1.47,.13)
 for(let i=0;i<7;i++){
   const x=15.95+i*.72
   box(brass,x,-2.05,-37.55,.58,.68,.06)
   box(m.warm,x,-2.05,-37.51,.44,.52,.04)
 }
 for(const x of [16.55,19.65])put(cyl,m.black,x,-3.05,-37.51,.52,.12,.52,0,Math.PI/2)
 box(brass,18.1,-1.49,-37.51,5.45,.13,.11)
 // Original archive display cases, leave all central walkways clear.
 for(const z of [-35.6,-30.0]){
   solid(slate,22.35,-4.05,z,.95,.9,1.65)
   box(brass,22.35,-3.56,z,1.03,.08,1.75)
   for(let i=0;i<4;i++){
     box(ivory,22.38,-3.25,z-.58+i*.38,.23,.5,.29,0,.21,.17)
     box(m.warm,22.25,-3.02,z-.58+i*.38,.035,.055,.29)
   }
 }
 for(const x of [15.4,18.4,21.4]){
   for(const z of [-37.6,-28.4]){
     box(brass,x,-2.14,z,.11,3.84,.15)
     box(m.warm,x,-2.14,z< -33?z+.092:z-.092,.065,3.15,.045)
   }
   box(brass,x,-.45,-33,.11,.12,8.35)
   box(m.warm,x,-.52,-33,.055,.04,5.2)
 }
}
