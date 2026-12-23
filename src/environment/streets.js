import * as T from 'three'
import {canvas} from '../rendering/materials.js'

// A shallow illustrated interior behind each shopfront. Warm lamps, timber
// shelves and cool reflections use one shared texture for each type of shop.
function shopWindow(style){
 const map=canvas(384,512,c=>{
   const gradient=c.createLinearGradient(0,0,0,512)
   gradient.addColorStop(0,'#272736')
   gradient.addColorStop(.58,['#9c6545','#557373','#826358'][style])
   gradient.addColorStop(1,'#201d29')
   c.fillStyle=gradient;c.fillRect(0,0,384,512)
   c.fillStyle='#161f27';c.fillRect(0,0,384,40)
   for(const x of [83,301]){
     c.fillRect(x,0,3,100)
     const light=c.createRadialGradient(x,112,4,x,112,118)
     light.addColorStop(0,'#ffda86cc');light.addColorStop(1,'#ffb46500')
     c.save();c.fillStyle=light;c.fillRect(x-118,0,236,230)
     c.fillStyle='#ffde98';c.fillRect(x-24,98,50,12);c.restore()
   }
   if(style===0){
     const spine=['#bd7b45','#33414b','#927557','#783b35','#d2ba85']
     for(let row=0;row<4;row++){
       const y=201+row*68
       for(let j=0;j<23;j++){
         const h=26+(j*13+row*17)%32
         c.fillStyle=spine[(3*j+row)%5];c.fillRect(18+j*15,y-h,12,h)
         c.fillStyle='#e7c17c66';c.fillRect(19+j*15,y-h+6,10,3)
       }
       c.fillStyle='#31272a';c.fillRect(8,y,368,12)
     }
   }else if(style===1){
     for(let j=0;j<5;j++){
       const x=42+j*75,y=382-(j%3)*31
       c.fillStyle='#b96b48';c.fillRect(x-22,y,44,60)
       for(let i=-3;i<=3;i++){
         c.fillStyle=i%2?'#264c41':'#50795a'
         c.beginPath();c.ellipse(x+i*11,y-40,10,47,-i*.27,0,Math.PI*2);c.fill()
       }
     }
   }else{
     c.fillStyle='#322a34';c.fillRect(71,143,242,215)
     c.fillStyle='#e6be88';c.fillRect(82,154,220,193)
     c.fillStyle='#ac553c';c.beginPath();c.arc(192,235,58,0,Math.PI*2);c.fill()
     for(let i=0;i<13;i++){
       const h=24+((i*19)%57)
       c.fillStyle=i%2?'#334653':'#22323e';c.fillRect(88+i*16,340-h,16,h)
     }
   }
   c.fillStyle='#14202e';c.fillRect(0,434,384,78)
   c.fillStyle='#bb8f60';c.fillRect(0,430,384,5)
   c.fillStyle='#b4def01c'
   for(const x of [12,106,292]){
     c.beginPath();c.moveTo(x,0);c.lineTo(x+62,0);c.lineTo(x-105,512);c.lineTo(x-167,512);c.fill()
   }
   c.fillStyle='#172430';c.fillRect(0,66,384,9);c.fillRect(188,0,8,512)
 })
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe0be,
   emissiveIntensity:.32,roughness:.27,metalness:.23})
}

export function highStreet(b){
 const {m,box,put,plane}=b
 const panes=[0,1,2].map(shopWindow)
 const awnings=[m.p(0x74313a,.71),m.p(0x194348,.7),m.p(0x384058,.69)]
 for(let i=-3;i<=3;i++){
   const x=i*13,style=(i+3)%3
   box(m.city,x,11,40,12.9,22,10)
   box(m.onyx,x,2,34.95,13,4,.3)
   box(m.bronze,x,3.97,34.69,12.94,.12,.36)
   for(let j=-2;j<=2;j++){
     const u=x+j*2.43
     if(j===0){
       box(m.facade,u,1.7,34.7,2.24,3,.1)
       box(m.black,u,1.69,34.61,.057,3,.08)
       for(const s of [-1,1])box(m.bronze,u+s*.13,1.45,34.56,.054,.64,.074)
     }else{
       put(plane,panes[style],u,1.7,34.63,2.24,3,1,Math.PI)
       box(m.stone,u,.16,34.69,2.36,.29,.32)
     }
   }
   // Keep the canopies beyond the square's existing travel boundary.
   box(awnings[style],x,3.55,34.42,12.32,.095,.86,0,-.29)
   box(awnings[style],x,3.32,34.018,12.32,.24,.058)
   box(m.bronze,x,3.18,34.016,12.33,.042,.068)
   box(m.warm,x,3.26,34.39,11.95,.037,.037)
   for(const s of [-1,1]){
     box(m.stone,x+s*6.28,2,34.68,.36,4,.35)
     for(let k=0;k<4;k++){
       const y=5.4+k*4.25
       box(m.black,x+s*3.14,y,34.91,5.88,.19,.42)
       box(m.steel,x+s*3.14,y+.09,34.67,5.91,.05,.05)
     }
   }
 }
}

export function streetDetails(b){
 const {m,box,put,cyl,plane}=b
 // One repeatable cast-iron grate texture, with an open centre for the trunk.
 const grate=canvas(256,256,c=>{
   c.translate(128,128);c.strokeStyle='#62666a'
   for(const r of [38,56,78,99,116]){
     c.lineWidth=r===116?7:3;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
   }
   for(let i=0;i<36;i++){
     c.rotate(Math.PI/18);c.fillStyle=i%3?'#424d51':'#987451'
     c.fillRect(-2,38,4,78)
   }
 })
 const iron=new T.MeshStandardMaterial({map:grate,alphaTest:.48,metalness:.59,roughness:.42})
 iron.userData.minQuality=1
 for(const side of [-1,1]){
   for(const [x,z] of [[21,-28],[21,-15],[21,-2],[21,10],[8,10],[16,10]])
     put(plane,iron,side*x,.032,z,1.61,1.61,1,0,-Math.PI/2)
   for(const x of [side*5,side===1?18.25:-13]){
     for(const y of [.74,3.83,5.18])put(cyl,m.bronze,x,y,13,.175,.09,.175)
     box(m.black,x,4.99,13.39,.067,.075,.91,0,-.67)
     box(m.steel,x,5.244,14,.247,.111,1.03)
   }
   // Recessed curb drains and parallel stop lines leave the crossing unobstructed.
   for(const x of [6,14,22]){
     box(m.black,side*x,.001,14.42,1.15,.014,.38)
     for(let j=-6;j<=6;j++)box(m.steel,side*x+j*.083,.011,14.42,.027,.008,.345)
   }
   box(m.paint,side*5.15,.005,21,.135,.014,9.8)
   for(let j=0;j<9;j++){
     const x=side*(5.5+j*1.76)
     box(m.steel,x,.04,14,.11,.012,.21)
   }
 }
}
