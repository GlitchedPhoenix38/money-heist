import * as T from 'three'
import {canvas} from '../rendering/materials.js'

// Original panoramic prints for the two offices. A common horizon ties the
// amber morning in the boardroom to the cooler river scene across the aisle.
function panorama(day){
 const map=canvas(1024,384,(c,w,h)=>{
   const sky=c.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,day?'#884540':'#18283f')
   sky.addColorStop(.67,day?'#efb376':'#70a099')
   sky.addColorStop(1,'#243c49')
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   const sun=day?726:295
   c.fillStyle=day?'#ffe4a0':'#e4d8ac'
   c.beginPath();c.arc(sun,146,76,0,Math.PI*2);c.fill()
   for(let layer=0;layer<3;layer++){
     c.fillStyle=(day?['#c77c53','#904b3a','#323344']:['#547c81','#325368','#1e3044'])[layer]
     for(let i=0;i<33;i++){
       const x=i*33-10*layer
       const height=32+(2-layer)*24+Math.sin(i*2.4+layer)*24+((i*17+layer*11)%53)
       const top=257-height
       c.fillRect(x,top,35,height+1)
       c.fillRect(x+6,top-10,23,11)
       if(i%4===0)c.fillRect(x+16,top-32,3,26)
       if(layer===2){
         c.save();c.fillStyle='#f4cb88'
         for(let j=0;j<5;j++)if((i+j)%3)c.fillRect(x+6+j*5,top+6,2,8)
         c.restore()
       }
     }
   }
   c.fillStyle=day?'#403746':'#163442';c.fillRect(0,255,w,129)
   for(let i=0;i<51;i++){
     c.fillStyle=i%4?'#eebc7266':'#ffeab2'
     c.fillRect(sun+Math.sin(i*5)*64-45,257+i*2.45,15+(i*29)%87,1.6)
   }
   // Tram viaduct, with a short line of illuminated windows.
   c.strokeStyle='#111e2b';c.lineWidth=12
   for(let i=0;i<6;i++){
     c.beginPath();c.arc(86+i*172,382,86,Math.PI,2*Math.PI);c.stroke()
   }
   c.fillStyle='#121e29';c.fillRect(0,278,w,18)
   const tram=day?145:698
   c.fillRect(tram,248,144,30);c.fillStyle='#f7c47e'
   for(let j=0;j<10;j++)c.fillRect(tram+5+j*14,253,9,13)
 })
 return new T.MeshStandardMaterial({map,roughness:.67,emissiveMap:map,emissive:0x423b30})
}

function reception(b,x){
 const {m,box,put,cyl,round}=b
 // Compact reading lamp, offset from the existing monitor and pen cup.
 const u=x-.79,z=-10.64
 put(cyl,m.bronze,u,1.201,z,.269,.042,.269)
 put(cyl,m.black,u,1.231,z,.203,.028,.203)
 put(cyl,m.bronze,u,1.387,z,.026,.306,.026)
 put(round,m.facade,u,1.55,z,.48,.152,.216)
 box(m.white,u,1.475,z,.397,.019,.146)
 for(const side of [-1,1]){
   box(m.bronze,u+side*.221,1.55,z,.017,.114,.194)
   box(m.bronze,x+side*1.026,.623,-10.102,.022,.414,.017)
   box(m.bronze,x,.623+side*.202,-10.102,2.07,.018,.017)
 }
 // The counter ledge and document tray stay within the original desktop.
 box(m.bronze,x,1.12,-10.087,4.04,.021,.023)
 box(m.wood,x+.93,1.198,-10.49,.71,.036,.49)
 box(m.onyx,x+.93,1.225,-10.49,.64,.018,.437)
 for(let i=0;i<3;i++){
   box(m.ivory,x+.88+i*.026,1.242+i*.009,-10.49,.414,.007,.305,.04*i)
 }
 box(m.bronze,x+1.15,1.259,-10.49,.019,.016,.25,-.12)
 for(let i=0;i<5;i++)box(m.stone,x+.88,1.266,-10.55+i*.029,.255,.002,.007)
}

function office(b,s){
 const {m,box,put,plane}=b
 const x=s*12
 // The outside wall faces inward. All framing is shallow, with no floor props.
 box(m.wood,s*15.79,1.99,-18,.084,3.96,7.62)
 box(m.bronze,s*15.718,2.48,-18,.069,2.19,5.62)
 box(m.black,s*15.67,2.48,-18,.047,2.12,5.54)
 put(plane,panorama(s>0),s*15.638,2.48,-18,5.34,2,1,-s*Math.PI/2)
 for(const edge of [-1,1]){
   box(m.bronze,s*15.622,2.48,-18+edge*.89,.033,2.08,.033)
   box(m.onyx,s*15.697,2.4,-18+edge*3.28,.11,2.53,.36)
   box(m.warm,s*15.63,2.4,-18+edge*3.28,.035,2.17,.046)
 }
 box(m.bronze,s*15.71,.97,-18,.07,.041,7.61)
 // Workstations keep their screens. The opposite boardroom gets leather folios.
 for(const row of [-1,0,1]){
   const z=-18+row*1.32
   if(s>0){
     box(m.sofa,x-.56,.873,z,.53,.032,.39)
     box(m.ivory,x-.56,.894,z,.46,.009,.34)
     box(m.bronze,x-.56,.904,z+.12,.33,.01,.018)
   }else{
     box(m.black,x-.54,.875,z+.19,.28,.032,.26)
     box(m.wood,x-.54,.901,z+.19,.258,.018,.239)
   }
 }
 // Tall acoustic battens flank the existing presentation screen.
 for(const side of [-1,1])for(let j=0;j<5;j++){
   box(j===2?m.bronze:m.onyx,x+side*(2.93+j*.17),2.3,-21.863,.085,4.45,.083)
 }
}

function serviceRoom(b,s){
 const {m,box,put,cyl}=b
 const x=s*12
 for(const dx of [-2,2]){
   box(m.black,x+dx,4.51,-26,.33,.12,5.18)
   box(m.white,x+dx,4.43,-26,.16,.036,4.84)
 }
 for(let i=0;i<4;i++){
   const u=s*(9.24+1.67*i)
   for(let row=0;row<5;row++){
     const y=.27+row*.45
     box(m.ivory,u-.46,y,-27.577,.19,.064,.027)
     box(m.onyx,u-.46,y,-27.562,.12,.013,.008)
   }
   if(s>0){
     // Document boxes sit on top of the existing storage cabinets.
     for(let j=0;j<3;j++){
       const v=u+(j-1)*.47
       box((i+j)%2?m.ivory:m.wood,v,2.63,-28,.422,.34,.51)
       box(m.black,v,2.8,-28,.444,.052,.53)
       box(m.onyx,v,2.65,-27.735,.122,.05,.023)
     }
   }else{
     // Ventilation and pipework distinguish maintenance from the public offices.
     box(m.black,u,3.31,-22.16,1.48,1.19,.12)
     for(let j=0;j<8;j++)box(m.steel,u,2.86+j*.128,-22.244,1.36,.052,.083,0,.28)
   }
 }
 if(s<0)for(let i=0;i<3;i++){
   put(cyl,i===1?m.bronze:m.steel,-15.69,3.25+i*.23,-26,.108,7.44,.108,0,Math.PI/2)
   for(const z of [-23,-25,-27,-29])put(cyl,m.black,-15.69,3.25+i*.23,z,.15,.08,.15,0,Math.PI/2)
 }
}

export const stackHeight=column=>Math.ceil(3-Math.abs(column)*.48)

function galleryCases(b){
 const {m,box,put,plane}=b
 // Shared mint stamp for the exposed top layer. No extra transparent glass.
 const stamp=canvas(128,128,c=>{
   c.strokeStyle='#804617';c.lineWidth=7
   c.beginPath();c.arc(64,64,55,0,2*Math.PI);c.stroke()
   for(let i=-1;i<=1;i++){
     c.beginPath();c.moveTo(32,62+i*14);c.lineTo(64,41+i*14);c.lineTo(96,62+i*14);c.stroke()
   }
 })
 const mark=new T.MeshStandardMaterial({map:stamp,alphaTest:.45,roughness:.49,metalness:.38})
 mark.userData.minQuality=2
 for(const s of [-1,1])for(const z of [-30,-35,-40]){
   const x=s*5
   for(const side of [-1,1]){
     box(m.bronze,x,-2.314,z+side*1.047,3.69,.026,.041)
     box(m.bronze,x+side*1.815,-2.314,z,.046,.026,2.06)
     box(m.bronze,x,-3.83+side*.184,z+1.107,2.82,.018,.019)
     box(m.bronze,x+side*1.413,-3.83,z+1.107,.017,.386,.019)
     for(const end of [-1,1]){
       box(m.bronze,x+side*1.842,-3.265,z+end*1.091,.086,.173,.079)
       box(m.bronze,x+side*1.842,-2.424,z+end*1.091,.086,.134,.079)
     }
   }
   if(s>0)for(let i=-4;i<=4;i++){
     const y=-3.276+(stackHeight(i)-1)*.148+.074
     for(let j=-2;j<=2;j++)put(plane,mark,x+i*.377,y,z+j*.355,.143,.143,1,0,-Math.PI/2)
   }
 }
}

export function interiors(b){
 b.zone('lobby')
 for(const side of [-1,1]){
   reception(b,side*4.2)
   office(b,side)
   serviceRoom(b,side)
 }
 b.zone('gallery')
 galleryCases(b)
}
