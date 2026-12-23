import {terraceFloor,terraceDetails} from './terrace.js'
import * as T from 'three'
import {prism} from '../cast/roster.js'
import {tiles} from '../interactions/prism.js'
export function lantern(b){
 const {m,scene,solid,put,cyl,box,sign,zone,shadow,plant}=b
 zone('city')
 const garnet=m.p(0x711828,.45,.22)
 const floor=terraceFloor(m)
 const glass=m.p(0x4e2731,.26,.57)
 box(floor,11.98,.008,10.98,6.52,.015,5.32)
 for(let a of [-1,1]){
  solid(m.black,12+a*3.21,1.75,13.59,.14,3.5,.14)
  box(m.bronze,12+a*3.21,1.75,13.47,.05,3.5,.05)
  for(let j=0;j<3;j++)box(m.bronze,12+a*(3.17-j*.06),.02,10.96,.016,.005,5.29)
  plant(12+3.06*a,.014,12.83,.83)
 }
 solid(garnet,12,1.74,13.67,6.55,3.48,.17)
 for(let i=-25;i<=25;i++)box(m.wood,12+.124*i,1.72,13.55,.091,3.42,.101)
 solid(m.black,12,3.58,11,6.85,.22,5.82)
 for(let i=-6;i<=6;i++)box(m.bronze,12+i*.51,3.425,11,.042,.089,5.74)
 for(let s of [-1,1]){
  box(m.warm,12+s*3.21,3.39,11,.031,.041,5.7)
  for(let j=0;j<3;j++){
   let x=12+s*(2.18+.28*j),h=2.5+.22*Math.sin(j*3.8)
   put(cyl,m.black,x,3.06,12.81,.022,.87,.022)
   put(cyl,garnet,x,h,12.81,.221,.49,.221)
   put(cyl,m.warm,x,h-.23,12.81,.229,.047,.229)
   put(cyl,m.bronze,x,h+.24,12.81,.24,.055,.24)
  }
 }
 box(glass,12,2.54,13.41,4.07,.94,.09)
 sign('T H E   L A N T E R N',12,2.65,13.34,3.71,.386,Math.PI,'#ffe1ad')
 sign('M E R I D I A N    •    S O C I A L',12,2.32,13.34,2.67,.165,Math.PI,'#ffd0aa')
 sign('THE   LANTERN',8.55,3.56,11,3.31,.195,-Math.PI/2)
 box(m.red,12,3.39,8.14,6.78,.054,.047)
 // Café table with mugs and a folded newspaper
 put(cyl,m.bronze,12,.48,10.62,.124,.9,.124)
 put(cyl,m.black,12,.037,10.62,.68,.055,.68)
 put(cyl,m.wood,12,.944,10.62,1.49,.11,1.49)
 put(cyl,m.bronze,12,.944,10.62,1.505,.028,1.505)
 b.physics.box(12,.52,10.62,1.21,1,1.21)
 shadow(12,.024,10.62,2.81,2.81)
 for(let i=0;i<4;i++){
   const x=12+.51*Math.cos(i*1.57),z=10.62+.51*Math.sin(i*1.57)
   put(cyl,m.ivory,x,1.074,z,.121,.148,.121)
   put(cyl,m.black,x,1.15,z,.103,.005,.103)
   box(m.bronze,x+.073,1.079,z,.032,.065,.02)
 }
 box(m.ivory,12,1.009,10.62,.37,.021,.27,.54)
 terraceDetails(b,garnet)
 // Freestanding, fictional pattern game
 solid(m.onyx,prism.x,.583,prism.z,.824,1.133,.67)
 box(m.red,prism.x,1.126,prism.z,.864,.069,.71)
 box(m.black,prism.x,1.22,prism.z,.88,.14,.67)
 for(let i=0;i<4;i++)box(m.light(tiles[i][2],1.71),prism.x+(i-1.5)*.191,1.297,prism.z,.15,.028,.226)
 sign('P R I S M',prism.x-.417,.886,prism.z,.54,.129,-Math.PI/2)
 sign('P R I S M',prism.x,.886,prism.z-.35,.63,.126,Math.PI)
 const glow=new T.PointLight(0xffb378,15,6.5)
 glow.position.set(11.82,3.02,10.77);scene.add(glow)
 const ember=new T.PointLight(0xf72a4a,9,5.3);ember.position.set(11.23,1.49,13.21);scene.add(ember)
 const drops=[]
 for(let i=0;i<96;i++)drops.push((Math.random()-.5)*6,Math.random()*3.3,(Math.random()-.5)*4.6)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(drops,3)),new T.PointsMaterial({color:0xffcf89,size:.014,transparent:true,opacity:.59,depthWrite:false}))
 dust.position.set(12,0,11);scene.add(dust)
 return (t,p,mission)=>{
   ember.visible=!mission||p.z>=6
   const k=Math.max(0,1-Math.max(0,p.distanceTo(glow.position)-9)/12)
   glow.intensity=k*(15+Math.sin(t*.8)*.38);ember.intensity=k*(10+.45*Math.sin(t*2.3))
   dust.position.y=.13*Math.sin(t*.5);dust.rotation.y=.09*Math.sin(t*.22);dust.visible=k>0
 }
}