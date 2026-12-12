export function tour(panels,audio){
 let open=false,fraction=0,index=0,near=null,message='',timer=0
 const route=['Enter Meridian Bank','Visit the reception desk','Descend to the Gold Gallery','Inspect the gold display','Explore Meridian Bank']
 const spots=[[4.2,0,-11,'Read directory','Gold Gallery  /  B1     •     Boardroom  /  East'],[-4.2,0,-11,'Read directory','Private offices  /  West     •     Lifts  /  North'],[5,-4.5,-35,'Inspect gold','MERIDIAN COLLECTION     /     Cast gold, 1924'],[-5,-4.5,-35,'Inspect notes','ARCHIVE     /     First issue banknotes'],[0,-4.5,-42,'Inspect seal','The Meridian Seal     /     Founders’ collection']]
 function reset(){open=false;fraction=index=timer=0;near=null;move(0)}
 function move(dt){
  fraction=Math.max(0,Math.min(1,fraction+dt*(open?1.58:-1.58)))
  for(let {s,g,c} of panels){
    g.position.x=s*(1+2.04*fraction)
    c.setTranslation({x:g.position.x,y:1.65,z:0})
  }
 }
 function update(dt,p,hud){
   if(Math.abs(p.z)<.63&&Math.abs(p.x)<2&&!open&&fraction>.05)open=true
   move(dt);timer-=dt
   const inside=p.z<0&&Math.abs(p.x)<16&&p.z>-30
   const gallery=p.y< -3.8
   let name=gallery?'Gold Gallery':!inside?'Meridian Square':p.y<-.3?'Gallery Stairs':p.z<-14&&Math.abs(p.x)>7.8?(p.z<-22?(p.x>0?'Storage':'Maintenance'):(p.x>0?'Boardroom':'Private Offices')):'Grand Atrium'
   if(index===0&&inside&&p.z<-.9)index=1
   if(index===1&&inside&&p.z<-8)index=2
   if(index===2&&gallery)index=3
   near=Math.abs(p.z)<2.75&&Math.abs(p.x)<2.6?'door':spots.find(([x,y,z])=>Math.hypot(x-p.x,y-p.y,z-p.z)<3.61)
   hud.place.textContent=name
   hud.goal.textContent=route[index]
   hud.prompt.textContent=timer>0?message:near?'[ E ]   '+(near==='door'?(open?'Close doors':'Open doors'):near[3]):''
   hud.prompt.hidden=!hud.prompt.textContent
 }
 function interact(p){
  if(near==='door'){
    if(open&&Math.abs(p.z)<.71){message='Step clear of the doors';timer=1;return}
    open=!open;audio.door()
  }else if(near){
    message=near[4];timer=3;audio.click()
    if(near===spots[2])index=4
  }
 }
 return {update,reset,interact,admit(dt){open=true;move(dt)},open(){open=true;move(1)}}
}