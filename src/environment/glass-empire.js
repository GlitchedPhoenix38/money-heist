import {glassEmpire as d} from './glass-empire-layout.js'
// Original transparent civic observatory. The accessible upper platform is
// a real walkable deck with bounded stairs; exterior spire is scenery only.
export function glassEmpireTower(b){
 const {zone,m,box,solid,put,cyl,ball,sign,shadow,physics}=b
 const s=d.stair,deck=d.deck,mid=(a,b)=>(a+b)/2,end=s.start+s.steps*s.tread,h=deck.y
 const teal=m.p(0x315465,.48,.24),light=m.p(0x8bb8bd,.55,.18),stone=m.p(0xb6b6a8,.68,.05),gold=m.bronze
 zone('glassEmpire')
 physics.box(mid(d.west,d.east),.004,mid(d.far,d.near),d.east-d.west,.03,d.near-d.far)
 for(let x=d.west+1;x<d.east;x+=2)for(let z=d.far+1;z<d.near;z+=2)
  box((Math.round(x+z)%4===0)?teal:stone,x,.005,z,1.98,.027,1.98)
 const wall=(x,z,w,l,height=2.8)=>{solid(teal,x,height/2,z,w,height,l);box(gold,x,height,z,w+.05,.075,l+.05)}
 wall(d.east-.15,mid(d.far,d.near),.3,d.near-d.far)
 for(const z of [d.far+.15,d.near-.15])wall(mid(d.west,d.east),z,d.east-d.west,.3)
 for(const [a,b] of [[d.far,d.gateFar],[d.gateNear,d.near]])wall(d.west+.15,mid(a,b),.3,b-a)
 // Thin portal and original artwork flank the open public entrance.
 for(const z of [-20.25,-15.75]){wall(40.1,z,.44,.42,3.7);box(light,40.1,3.71,z,.58,.12,.58)}
 box(teal,40.1,3.72,-18,.43,.33,4.8);sign('G L A S S   E M P I R E',39.86,3.72,-18,4.1,.27,-Math.PI/2)
 // 24 equal shallow stair treads and windowed side panels. No changing
 // collision or simulated lift. The safe upper landing is bounded on edges.
 for(let i=0;i<s.steps;i++){
   const y=(i+1)*s.rise,x=s.start+(i+.5)*s.tread
   solid(teal,x,y/2,s.z,s.tread,y,s.width)
   box(stone,x,y+.008,s.z,s.tread-.012,.019,s.width-.02)
   box(gold,x-s.tread*.42,y+.023,s.z,.045,.015,s.width-.02)
   for(const z of [s.z-s.width/2,s.z+s.width/2]){
     physics.box(x,y+.73,z,s.tread,1.46,.12)
     box(m.glass,x,y+.7,z,s.tread,.95,.08)
     box(gold,x,y+1.27,z,s.tread,.08,.12)
     if(i%3===0)box(teal,x,y+.63,z,.09,1.25,.15)
   }
 }
 // Full deck attached to last tread, with continuous edge rails and no
 // exposed high ledges. A low decorative base supports distant upper glazing.
 solid(teal,mid(deck.west,deck.east),h-.15,mid(deck.far,deck.near),deck.east-deck.west,.3,deck.near-deck.far)
 for(let z=deck.far+.5;z<deck.near;z+=1)box(stone,mid(deck.west,deck.east),h+.01,z,deck.east-deck.west-.03,.022,.97)
 function rail(x,z,w,l){physics.box(x,h+.75,z,w,1.5,l);box(m.glass,x,h+.66,z,w,1.15,l);box(gold,x,h+1.26,z,w+.05,.1,l+.05)}
 rail(deck.east-.06,mid(deck.far,deck.near),.12,deck.near-deck.far)
 for(const z of [deck.far+.06,deck.near-.06])rail(mid(deck.west,deck.east),z,deck.east-deck.west,.12)
 for(const [a,b] of [[deck.far,s.z-s.width/2],[s.z+s.width/2,deck.near]])rail(deck.west+.06,mid(a,b),.12,b-a)
 // Original fantasy orrery, panorama and upper glazed spire. The orrery
 // is visual only, outside the clear center path where objectives are placed.
 for(const z of [-22.8,-13.1]){
   solid(teal,53.25,h+.48,z,.55,.96,.66)
   put(cyl,gold,53.25,h+1,z,.66,.09,.66)
   for(let i=0;i<7;i++){
     const a=i*Math.PI*2/7
     put(ball,i%2?light:m.warm,53.25+.26*Math.cos(a),h+1.25+.18*Math.sin(a),z+.27*Math.sin(a),.12,.12,.12)
   }
 }
 for(const x of [51.45,53.65])for(const z of [deck.far,deck.near])box(teal,x,6.4,z,.18,7.1,.18)
 for(let i=0;i<6;i++){
   const y=4.4+i*.93
   for(const z of [deck.far,deck.near]){
     box(m.glass,52.55,y,z,2.03,.89,.075)
     box(gold,52.55,y-.45,z,2.3,.08,.11)
   }
   box(m.glass,53.65,y,mid(deck.far,deck.near),.075,.89,deck.near-deck.far)
   box(gold,53.65,y-.45,mid(deck.far,deck.near),.11,.08,deck.near-deck.far)
 }
 box(teal,52.55,10.3,mid(deck.far,deck.near),2.5,.22,deck.near-deck.far+.35)
 for(let i=0;i<4;i++)box(gold,52.55,10.4+i*.27,mid(deck.far,deck.near),2.3-i*.28,.24,deck.near-deck.far-i*.6)
 put(cyl,gold,52.55,12.1,-18,.14,1.7,.14)
 put(ball,m.warm,52.55,13,-18,.39,.39,.39)
}
