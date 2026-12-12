export function sound(cfg){
 let ctx,master,wind,room,clock=0,tick=0,suspended=true
 function voice(freq,seconds,level,type='sine',end=freq,bus=master){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
   o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+seconds)
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.032,seconds*.19))
   g.gain.exponentialRampToValueAtTime(.0001,t+seconds)
   o.connect(g).connect(bus);o.start(t);o.stop(t+seconds)
 }
 function noise(hz,volume,seconds=0){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
   src.buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   const a=src.buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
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
 step(inside){if(ctx){noise(inside?1063:680,.31,.165);voice(117,.18,.152,'sine',43)}},
 update(dt,inside){
  if(!ctx||suspended)return
  master.gain.setTargetAtTime(cfg.volume,ctx.currentTime,.05)
  wind.setTargetAtTime(inside?.013:.19,ctx.currentTime,.45)
  room.setTargetAtTime(inside?.129:.01,ctx.currentTime,.45)
  if((clock-=dt)<0){
    clock=.58
    const f=[73.42,73.42,58.27,65.41][Math.floor(tick/8)%4]
    if(tick%4===0){voice(f/2,3.75,.18*cfg.music);voice(f,3.2,.053*cfg.music,'triangle')}
    voice(f*[2,3,4,3,2,4,3,6][tick++%8],1.42,.038*cfg.music)
  }
 }}
}