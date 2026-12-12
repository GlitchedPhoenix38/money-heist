export function sound(cfg){
 let linger=0,office=0,buffer,ctx,master,wind,room,clock=0,tick=0,suspended=true
 function voice(freq,seconds,level,type='sine',end=freq,bus=master){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
   o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+seconds)
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.032,seconds*.19))
   g.gain.exponentialRampToValueAtTime(.0001,t+seconds)
   o.connect(g).connect(bus);o.start(t);o.stop(t+seconds)
 }
 function noise(hz,volume,seconds=0){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
   if(!buffer){
    buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   }
   src.buffer=buffer
   src.loop=!seconds;filter.frequency.value=hz;g.gain.value=volume
   src.connect(filter).connect(g).connect(master);src.start()
   if(seconds){g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+seconds);src.stop(ctx.currentTime+seconds)}
   return g.gain
 }
 function start(){
   if(!ctx){
    ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)
    master.gain.value=cfg.volume;wind=noise(420,.17);room=noise(124,.02)
   }
   suspended=false;ctx.resume()
 }
 return {start,pause(){suspended=true;ctx?.suspend()},dispose(){ctx?.close()},
 click(){if(ctx&&!suspended)voice(680,.118,.072,'triangle',411)},
 door(){if(ctx){noise(1710,.21,.91);voice(154,.77,.091,'triangle',74)}},
 chime(i,status){
  if(!ctx||suspended)return
  const f=[293.66,369.99,440,587.33][i]
  voice(f,.38,.083);voice(f*2,.23,.023)
  if(status==='solved'){voice(880,1.16,.069);voice(1174,1.35,.046)}
  if(status==='miss')voice(136,.45,.103,'triangle',81)
 },
 step(inside,stone){if(ctx){
  noise(stone?1940:inside?1130:659,.28,stone?.26:.165)
  voice(stone?171:inside?117:94,.18,.152,'sine',43)
  if(inside)voice(218,.31,.033,'triangle',122)
 }},
 update(dt,inside,people){
  if(!ctx||suspended)return
  // Soft overlapping vowel-like tones and room transients.
  if((linger-=dt)<0&&people>0){
    linger=.25+Math.random()*1.5
    const pitch=105+Math.random()*93
    for(let n of [1,2,4,6])voice(pitch*n,.23+Math.random()*.43,.018/n,'triangle',pitch*n*(.85+Math.random()*.32))
  }
  if((office-=dt)<0){
    office=inside?.29+Math.random()*1.57:3+Math.random()*4
    if(inside)noise(3300,.058,.046)
    else{noise(670,.064,1.95);voice(91,2.7,.034,'triangle',75)}
  }
  if(!ctx||suspended)return
  master.gain.setTargetAtTime(cfg.volume,ctx.currentTime,.05)
  wind.setTargetAtTime(inside?.013:.19,ctx.currentTime,.45)
  room.setTargetAtTime(inside?.129:.01,ctx.currentTime,.45)
  if((clock-=dt)<0){
    clock=.58
    const f=[73.42,73.42,58.27,65.41][Math.floor(tick/8)%4]
    if(tick%8===0)voice(f*3,5,.026*cfg.music,'sine',f*2.99)
    if(tick%4===0){voice(f/2,3.75,.18*cfg.music);voice(f,3.2,.053*cfg.music,'triangle')}
    voice(f*[2,3,4,3,2,4,3,6][tick++%8],1.42,.038*cfg.music)
  }
 }}
}