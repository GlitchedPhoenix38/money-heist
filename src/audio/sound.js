export function sound(cfg){
 let fx,voices,air,music
 let lastInside
 let linger=0,office=0,buffer,ctx,master,wind,room,clock=0,tick=0,suspended=true
 function voice(freq,seconds,level,type='sine',end=freq,bus=fx){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
   o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+seconds)
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.032,seconds*.19))
   g.gain.exponentialRampToValueAtTime(.0001,t+seconds)
   o.connect(g).connect(bus);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+seconds)
 }
 function noise(hz,volume,seconds=0,bus=fx){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
   if(!buffer){
    buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   }
   src.buffer=buffer
   src.loop=!seconds;filter.frequency.value=hz;g.gain.value=volume
   src.connect(filter).connect(g).connect(bus);src.start()
   if(seconds){src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect()};g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+seconds);src.stop(ctx.currentTime+seconds)}
   return g.gain
 }
 let lastMix=[]
 const buses=[]
 function mix(){
   if(!ctx)return
   for(let i=0;i<buses.length;i++){
     const [gain,key]=buses[i],value=cfg[key]
     if(lastMix[i]===value||!Number.isFinite(value))continue
     lastMix[i]=value
     const now=ctx.currentTime
     gain.cancelScheduledValues(now)
     if(value<=0)gain.setValueAtTime(0,now)
     else gain.setTargetAtTime(Math.min(1,value),now,.04)
   }
 }
 function start(){
   if(!ctx){
    ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)
    function channel(value){
      const gain=ctx.createGain();gain.gain.value=value;gain.connect(master);return gain
    }
    fx=channel(cfg.effects);voices=channel(cfg.dialogue);air=channel(cfg.ambient);music=channel(cfg.music)
    buses.push([master.gain,'volume'],[fx.gain,'effects'],[voices.gain,'dialogue'],[air.gain,'ambient'],[music.gain,'music'])
    master.gain.value=cfg.volume;wind=noise(420,.17,0,air);room=noise(124,.02,0,air)
   }
   mix();suspended=false;ctx.resume()
 }
 return {start,mix,pause(){suspended=true;ctx?.suspend()},dispose(){ctx?.close()},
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
 line(){
   if(!ctx||suspended)return
   voice(185,.19,.055,'triangle',136,voices);voice(368,.23,.019,'sine',337,voices)
 },
 event(type,s){
   if(!ctx||suspended)return
   if(type==='burst'){
     const i=s.slot
     voice([840,1070,285][i],[.29,.14,.52][i],.124,['sine','triangle','triangle'][i],[163,486,38][i])
     voice([172,323,92][i],.21,.17,'sine',53)
     if(i===2)noise(860,.37,.59)
     if(s.hit)voice(1580,.11,.061,'sine',2060)
   }
   if(type==='charge')voice(146,s.kit.charge,.09,'triangle',1180)
   if(type==='full'||type==='swap')voice(960,.19,.057,'sine',1390)
   if(type==='empty')voice(101,.14,.07,'square',75)
   if(type==='orb')voice(537,.42,.071,'triangle',83)
   if(type==='down'||type==='impact'||type==='hurt'){
     noise(1630,.25,.29);voice(type==='down'?660:124,.47,.161,'sine',43)
   }
 },
 reward(kind){
   if(!ctx||suspended)return
   if(kind==='fail'){voice(228,2,.2,'triangle',36);noise(219,.4,2);return}
   const notes=kind==='win'?[220,330,440,554.37,659.25]:kind==='loot'?[587,880,1174]:[440,659]
   notes.forEach((hz,i)=>voice(hz,kind==='win'?3.8:1+i*.28,.09/(1+i*.36),'sine',hz*1.001))
   if(kind==='loot')voice(290,.31,.08,'triangle',1174)
 },
 update(dt,inside,people,training,score){
  if(!ctx||suspended)return
  mix()
  // Soft overlapping vowel-like tones and room transients.
  if(!training&&(linger-=dt)<0&&people>0){
    linger=.25+Math.random()*1.5
    const pitch=105+Math.random()*93
    for(let n of [1,2,4,6])voice(pitch*n,.23+Math.random()*.43,.018/n,'triangle',pitch*n*(.85+Math.random()*.32),voices)
  }
  if((office-=dt)<0){
    office=inside?.29+Math.random()*1.57:3+Math.random()*4
    if(training)voice(72,1.72,.034,'sine',58,air)
    else if(inside)noise(3300,.058,.046,air)
    else{noise(670,.064,1.95,air);voice(91,2.7,.034,'triangle',75,air)}
  }
  if(!ctx||suspended)return
  if(lastInside!==inside){
    lastInside=inside
    wind.cancelScheduledValues(ctx.currentTime);room.cancelScheduledValues(ctx.currentTime)
    wind.setTargetAtTime(inside?.013:.19,ctx.currentTime,.45)
    room.setTargetAtTime(inside?.129:.01,ctx.currentTime,.45)
  }
  if((clock-=dt)<0){
    if(score==='failed')return
    const action=training||score==='complication'
    const finish=score==='finale'||score==='Finale'
    const pace=score==='High tension'?.31:score==='Suspense'?.42:score==='briefing'?.73:.58
    clock=action?.232:pace
    if(score){
      const bar=Math.floor(tick/8)%4
      const bass=(finish?[110,146.83,164.81,220]:[110,87.31,82.41,73.42])[bar]
      if(tick%4===0){
        voice(bass,3.2,.094,'triangle',bass*.998,music)
        voice(bass*1.5,3.8,.058,'sine',bass*1.505,music)
      }
      if(action||pace<.5){
        voice(127,.21,.16,'sine',41,music)
        if(tick%4===2)noise(1450,.077,.16,music)
      }
      const melody=bass*(finish?[2,3,4,5,6,4,5,3]:action?[1,3,1,2,4,2,3,2]:[3,2,4,3,2,1,3,1.5])[tick++%8]
      voice(melody,clock*3,.061,'sine',melody*.997,music)
      return
    }
    const f=[73.42,73.42,58.27,65.41][Math.floor(tick/8)%4]
    if(training){
      if(tick%2===0)voice(132,.23,.235,'sine',36,music)
      if(tick%4===2)noise(1600,.079,.14,music)
      voice(f*[1,2,1,3,2,3,4,2][tick%8],.36,.064,'triangle',f*1.03,music)
    }
    if(tick%8===0)voice(f*3,5,.026,'sine',f*2.99,music)
    if(tick%4===0){voice(f/2,3.75,.18,'sine',f/2,music);voice(f,3.2,.053,'triangle',f,music)}
    const note=f*[2,3,4,3,2,4,3,6][tick++%8]
    voice(note,1.42,.038,'sine',note,music)
  }
 }}
}