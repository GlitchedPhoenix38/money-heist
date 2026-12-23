import * as T from 'three'
import {center as X} from './config.js'
import {canvas} from '../rendering/materials.js'

// Static batches share the city material library. The hall occupies a separate
// island in Rapier and its entire render group is disabled outside training.
export function facility(b){
 b.zone('hall')
 const {m,physics,put,cyl,round,plane}=b
 const blocks=[],rotors=[]
 const panel=m.black.clone();panel.name='Barrier'
 const wall=m.p(0x293543,.42,.39),rim=m.p(0x68798a,.29,.68)
 const scarlet=m.p(0x9c1227,.41,.33),ochre=m.p(0xe69426,.5,.37)
 const cyan=m.light(0x78dcff,4),hot=m.light(0xff2241,4)
 const floor=m.asphalt.clone()
 floor.onBeforeCompile=m.asphalt.onBeforeCompile;floor.roughness=.29;floor.metalness=.35
 const box=(mat,x,...args)=>b.box(mat,x+X,...args)
 const solid=(mat,x,...args)=>b.solid(mat,x+X,...args)
 const sign=(txt,x,...args)=>b.sign(txt,x+X,...args)
 const soft=canvas(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#ffffffad');g.addColorStop(.35,'#ffffff45');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const glow=color=>new T.MeshBasicMaterial({color,map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const grit=canvas(512,512,c=>{
   c.clearRect(0,0,512,512)
   for(let j=0;j<3600;j++){
     c.fillStyle=j%3?'#0000004a':'#ffffff20'
     c.fillRect(Math.random()*512,Math.random()*512,Math.random()*16,.82)
   }
 })
 grit.repeat.set(5,6)
 put(plane,new T.MeshBasicMaterial({map:grit,transparent:true,depthWrite:false}),X,.004,0,24,28,1,0,-Math.PI/2)
 for(const r of [3.1,3.26,3.31]){
   const circle=new T.RingGeometry(r,r+(r===3.1?.09:.024),96)
   put(circle,r===3.1?ochre:m.paint,X,.012,0,1,1,1,0,-Math.PI/2)
 }
 for(let j=0;j<32;j++){
   const t=j*Math.PI/16
   box(m.paint,3.48*Math.sin(t),.012,3.48*Math.cos(t),.034,.009,j%4?.13:.29,t)
 }
 const blue=glow(0x45bbff),red=glow(0xff2240)
 solid(m.black,0,-.23,0,25,.42,29)
 for(let i=-6;i<6;i++)for(let j=-7;j<7;j++)box(floor,i*2+1,-.05,j*2+1,1.984,.1,1.985)
 for(const s of [-1,1]){
   solid(wall,s*12,4.5,0,.6,9,28)
   solid(wall,0,4.5,s*14,25,9,.6)
   for(const x of [2.8,8.4]){
     box(ochre,x*s,.006,0,.046,.009,27)
     for(let z=-13;z<=13;z++)box(m.paint,(x-.18)*s,.008,z,.16,.008,.035)
   }
   for(let z=-12;z<=12;z+=4){
     // Piers, cross bracing, raised service walk and conduit.
     box(m.black,11.49*s,4.5,z,.6,9,.57)
     box(rim,11.08*s,4.5,z,.24,9,.66)
     box(hot,10.94*s,2.37,z,.04,3.2,.091)
     box(scarlet,11*s,.4,z,.31,.8,1)
     for(let h of [1,3.3,5.6,7.8])box(rim,11.3*s,h,z,1,.13,.84)
     box(rim,10*s,7.5,z,.24,4,.42,0,0,-s*.77)
     for(let j=0;j<4;j++)put(cyl,j===2?scarlet:m.steel,X+11.5*s,4.5,z+.8+j*.21,.15,8.9,.15)
     if(z<12){
       box(m.facade,11.66*s,5.73,z+2,.16,2.13,3.41)
       for(let j=0;j<5;j++)box(m.black,11.5*s,5.74,z+1+j*.53,.14,2.21,.046)
       box(cyan,10.19*s,4.33,z+2,.11,.062,2.6)
       put(plane,blue,X+10.12*s,4.3,z+2,5,1.3,1,-s*Math.PI/2)
     }
     physics.box(X+11.36*s,2.25,z,.98,4.5,.84)
   }
   box(m.black,s*10.97,4.49,0,1.78,.26,28)
   for(let y of [4.84,5.52])box(ochre,s*10.11,y,0,.055,.065,28)
   for(let z=-13;z<=13;z+=1.3)box(rim,s*10.11,5,z,.058,1.12,.062)
   for(let z of [-13.53,13.53]){
     const a=z<0?1:-1
     box(scarlet,s*7.41,4.5,z,3.65,9,.3)
     sign('03',s*7.41,5.94,z+a*.18,2.94,2.31,a===1?0:Math.PI,'#f5ece2')
     for(let j=-2;j<=2;j++)box(m.paint,s*7.41+j*.55,4.48,z+a*.18,.25,.37,.03,0,0,-.52)
     for(let x of [4.67,5.32,9.57]){
       box(m.black,x*s,4.5,z, .44,9,.73)
       box(x===4.67?cyan:hot,x*s,3.64,z+a*.396,.074,6.83,.041)
       put(plane,x===4.67?blue:red,X+x*s,3.8,z+a*.5,2.3,9,1,a===1?0:Math.PI)
     }
     // Backlit ventilation rotors.
     const x=X+s*7.4
     put(cyl,m.black,x,2.1,z+a*.18,3,.24,3,0,Math.PI/2)
     put(cyl,rim,x,2.1,z+a*.33,2.69,.09,2.69,0,Math.PI/2)
     const fan=new T.Group()
     const fin=new T.BoxGeometry(.29,1.02,.09)
     for(let j=0;j<9;j++){
       const t=j*Math.PI*2/9,o=new T.Mesh(fin,m.black)
       o.rotation.z=t+.32;o.position.set(-Math.sin(t)*.76,Math.cos(t)*.76,0);fan.add(o)
     }
     fan.position.set(x,2.1,z+a*.45);rotors.push(fan)
     put(cyl,m.black,x,2.1,z+a*.58,.61,.18,.61,0,Math.PI/2)
     for(let j=-7;j<=7;j++)box(rim,7.4*s+j*.18,2.1,z+a*.67,.022,2*Math.sqrt(1.92-(j*.18)**2),.02)
   }
   box(m.black,0,3,s*13.45,9.2,6,.48)
   for(let j=0;j<23;j++)box(wall,0,.1+j*.19,s*13.17,8.38,.164,.16)
   for(let x of [-4.16,4.16])box(rim,x,2.24,s*13,.19,4.48,.25)
   box(hot,0,4.51,s*13.06,8.5,.072,.069)
   sign(s===-1?'F O U N D R Y':'M E R I D I A N',0,5.24,s*13.11,7.84,.86,s===-1?0:Math.PI,'#ecf6ff')
   for(let j=-7;j<=7;j++)box(ochre,j*.52,.26,s*13.04,.21,.39,.03,0,0,-.46)
   for(const x of [-1,1]){
     box(rim,x*.045,2.24,s*13.07,.08,4.4,.1)
     box(m.black,x*2.21,2.3,s*13.03,2.34,.56,.05)
     for(let j=-2;j<=2;j++)box(j===0?hot:rim,x*2.21+j*.39,2.3,s*12.98,.27,.07,.04)
     box(wall,x*1.96,6.99,s*13.36,3.84,1.49,.22)
     for(let j=-4;j<=4;j++)box(m.black,x*1.96,6.99+j*.142,s*13.21,3.61,.071,.1)
   }
   physics.box(X,2.5,s*13.35,24,5,.92)
   for(let z of [-10,0,10]){
     const lamp=new T.PointLight(z===0?0xff3644:0x68cfff,z===0?58:76,13)
     lamp.position.set(X+s*6,4.4,z);rotors.push(lamp)
     put(plane,z===0?red:blue,X+s*6,.018,z,4.3,9,1,0,-Math.PI/2)
   }
 }
 box(m.black,0,9,0,24,.2,28)
 for(let z=-12;z<=12;z+=4){
   box(rim,0,8.54,z,24,.67,.3)
   for(let x=-9;x<=9;x+=3){
     box(wall,x,8.91,z+1.75,2.78,.08,3.33)
     box(m.black,x,8.08,z,2.74,.23,.55)
     box(cyan,x,7.94,z,2.46,.08,.41)
   }
 }
 for(const s of [-1,1]){
   for(const [x,z,w,h,d] of [[4.75,4.6,2.9,1.32,1.44],[8.7,-5.2,2.66,2.52,1.9],[2.8,-7,2.92,1.04,1.32],[9.5,8.9,1.95,1.78,2.1]]){
     const u=s*x
     blocks.push({x:X+u,z,w,d})
     solid(panel,u,h/2,z,w,h,d);b.shadow(X+u,.005,z,w*1.7,d*2)
     put(round,rim,X+u,h-.09,z,w+.04,.18,d+.05)
     for(const face of [-1,1]){
       const v=z+face*d*.5
       box(wall,u,h*.48,v,w-.12,h-.31,.046)
       for(const a of [-1,1]){
         box(ochre,u+a*(w*.5-.18),h*.5,v,.16,h-.07,.09)
         for(let j=0;j<4;j++)box(m.black,u+a*(w*.5-.18),.18+j*.19,v+.055*face,.17,.088,.02,0,0,.4)
       }
       box(cyan,u,h-.19,v+.05*face,w*.42,.039,.019)
       for(let j=0;j<4;j++)box(m.black,u,.23+j*.096,v+face*.053,w*.55,.043,.034)
       for(const a of [-1,1]){
         for(let j=0;j<3;j++)put(cyl,m.steel,X+u+a*(w*.5-.36),.21+j*(h-.44)/2,v+face*.04,.063,.043,.063,0,Math.PI/2)
         box(rim,u+a*(w*.5-.38),h/2,v+face*.02,.125,h-.17,.032)
       }
       if(h>1.2)sign('M   /   '+(s>0?'R':'L')+'  0'+Math.round(h*2),u,h-.44,v+face*.06,.83,.153,face>0?0:Math.PI,'#c3cfdc')
     }
   }
 }
 // Reinforced cable trays and service hatches along the edges of the floor.
 // Reuse the bay materials and the existing instanced boxes for both walls.
 for(const side of [-1,1]){
   for(const x of [9.88,10.43])box(m.black,side*x,.004,0,.047,.007,26.8)
   for(let z=-12;z<=12;z+=4){
     box(rim,side*10.15,.007,z,.48,.01,2.98)
     for(let j=-7;j<=7;j++)box(m.black,side*10.15,.015,z+j*.18,.39,.009,.091)
     box(ochre,side*10.15,.01,z+1.65,.52,.013,.086)
   }
   for(const x of [4.55,8.5]){
     box(m.black,side*x,8.49,0,.47,.34,27.4)
     box(rim,side*x,8.29,0,.35,.08,27.4)
     for(let z=-10;z<=10;z+=4){
       box(scarlet,side*x,8.28,z,.44,.14,.18)
       box(cyan,side*x,8.23,z-1,.055,.025,1.34)
     }
   }
 }
 // Directional wear along both training lanes. Repeated scuffs share one map.
 const wear=canvas(256,512,c=>{
   let seed=2381
   const next=()=>{seed=seed*16807%2147483647;return seed/2147483647}
   for(let i=0;i<190;i++){
     const x=next()*256,y=next()*512
     c.strokeStyle=i%4?'rgba(2,10,23,.24)':'rgba(196,222,227,.18)'
     c.lineWidth=.55+next()*1.8
     c.beginPath();c.moveTo(x,y);c.lineTo(x+next()*5-2.5,y+8+next()*89);c.stroke()
   }
 })
 const tracks=new T.MeshBasicMaterial({map:wear,transparent:true,depthWrite:false})
 tracks.userData.minQuality=2
 for(const side of [-1,1])for(const z of [-8,0,8])
   put(plane,tracks,X+side*1.74,.007,z,1.27,7.9,1,0,-Math.PI/2)
 const motes=[]
 for(let i=0;i<540;i++)motes.push(Math.random()*22-11,Math.random()*7,Math.random()*25-12.5)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(motes,3)),new T.PointsMaterial({color:0xaee4ff,size:.024,transparent:true,opacity:.39,depthWrite:false}))
 dust.position.x=X;rotors.push(dust)
 return {blocks,attach(group){group.add(...rotors)},update(t){dust.position.y=Math.sin(t*.42)*.31;dust.rotation.y=t*.019;for(const f of rotors)if(f.isGroup)f.rotation.z=t*1.5}}
}
