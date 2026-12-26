import './training.css'
import {applyUISettings} from '../settings.js'
import {briefing,clock} from './training.js'
import {platform} from '../platform/index.js'
import {recordTime} from '../training/records.js'
import {effectSettings,resultFX} from '../rendering/film-effects.js'
import {resolveLegacyResult} from '../story/legacy.js'
import {appendSaveWarning} from './recovery.js'
const icons={
 Training:'M12 1V6M12 18V23M1 12H6M18 12H23M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM10 12H14',
 Play:'M5 3L20 12L5 21Z',Settings:'M3 6H9M13 6H21M3 12H14M18 12H21M3 18H6M10 18H21M9 4H13V8H9ZM14 10H18V14H14ZM6 16H10V20H6Z',
 Controls:'M2 5H22V19H2ZM5 9H7M9 9H11M13 9H15M17 9H19M5 12H7M9 12H11M13 12H15M17 12H19M7 15H17',
 Credits:'M5 3H19V21H5ZM8 8H16M8 12H16M8 16H13'}
export const $=q=>document.querySelector(q)
export function menu(cfg,change,audio,apply,sim,mission,records,hub,tutorial,signal){
 let fromSafehouse=false,resultAnimation=null
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')??{matches:false}
 let back='Home'
 const nav=$('nav')
 applyUISettings(cfg)
 // Fullscreen can change outside the setting (browser controls, host frame,
 // OS Escape). Synchronize the live control without recreating the menu.
 const syncScreen=()=>{
   const control=nav.querySelector('[data-setting=full]')
   if(control){
     control.checked=platform.screenActive
     control.disabled=platform.screenState==='requesting'
     control.parentElement.firstChild.textContent=platform.screenState==='fit'?'Fullscreen · Fit active':platform.screenState==='requesting'?'Fullscreen · Requesting…':'Fullscreen'
   }
 }
 for(const event of ['fullscreenchange','meridian:screenchange'])document.addEventListener(event,syncScreen,{signal})
 function button(title,fn,primary=false,parent=nav){
   const el=document.createElement('button')
   el.type='button';el.className=primary?'primary':''
   el.innerHTML='<svg viewBox="0 0 24 24" fill="'+(title==='Play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7"><path d="'+(icons[title]||'M5 12H19M12 5L19 12L12 19')+'"/></svg>'+title
   el.onclick=()=>{if(!nav.contains(el))return;audio.start();audio.click();fn()}
   parent.append(el);return el
 }
 function options(){
  for(let [text,k,items] of [['Graphics','quality',['Low','Medium','High','Ultra']],['Resolution','scale',[.5,1.5,.05]],['Shadows','shadow',['Off','Medium','High','Ultra']],['Adaptive resolution','adaptive',['Off','On']],['Mouse sensitivity','mouse',[.2,3,.1]],['Master volume','volume',[0,1,.01]],['Music','music',[0,1,.01]],['Crowd density','density',['Light','Regular','Busy']],['Fullscreen','full'],['Field of view','fov',[48,82,1]],['Aim sensitivity','aimSpeed',[.15,1.6,.05]],['Camera shake','shake',[0,1,.05]],['Mission subtitles','subtitles',['Off','On']],['Objective markers','guides',['Off','On']],['Control mode','controlProfile',['Auto','Touch','Keyboard & mouse']],['Touch aim mode','touchAimMode',['Hold','Toggle']],['Left-handed controls','leftHanded',['Right-handed','Left-handed']],['Text scale','textScale',['100%','125%','150%','200%']],['Effects','fx',['Low','Medium','High']],['Sound effects','effects',[0,1,.01]],['Dialogue','dialogue',[0,1,.01]],['Ambient','ambient',[0,1,.01]]]){
   let label=document.createElement('label')
   label.textContent=text
   let select=typeof items?.[0]==='string'
   let e=document.createElement(select?'select':'input')
   const values=select?(k==='textScale'?[100,125,150,200]:items.map((_,i)=>i)):null
   if(select)items.forEach((s,i)=>e.add(new Option(s,values[i])))
   else if(items)Object.assign(e,{type:'range',min:items[0],max:items[1],step:items[2]})
   else {e.type='checkbox';e.checked=platform.screenActive}
   e.dataset.setting=k;e.setAttribute('aria-label',text)
   const inputPreference=['controlProfile','touchAimMode','leftHanded','textScale'].includes(k)
   e.id='setting-'+k;label.htmlFor=e.id
   if(inputPreference)label.classList.add('layoutPreference')
   e.value=cfg[k]
   e.onchange=async()=>{
    if(!items){try{await platform.fullscreen()}catch{label.firstChild.textContent='Fullscreen unavailable'}e.checked=platform.screenActive;return}
    // Native selects constrain ordinary input. Do not let a missing or
    // programmatically invalid new choice replace a saved preference.
    if(inputPreference&&!values.some(value=>String(value)===e.value)){e.value=cfg[k];return}
    cfg[k]=+e.value
    if(k==='leftHanded'||k==='textScale'){applyUISettings(cfg);e.scrollIntoView?.({block:'nearest',inline:'nearest'})}
    if(k==='quality'){cfg.shadow=cfg.quality;cfg.scale=[.65,.85,1,1.15][cfg.quality];show('Settings','[data-setting=quality]')}
    apply(k)
   }
   label.append(e);nav.append(label);if(!items)syncScreen()
  }
  button('Reset layout',()=>{
    cfg.leftHanded=0;cfg.textScale=100;applyUISettings(cfg)
    nav.querySelector('[data-setting=leftHanded]').value=0
    nav.querySelector('[data-setting=textScale]').value=100
    apply('textScale')
  })
 }
 function show(page,focusSelector){
   drawMenu(page)
   // Recreated controls must keep keyboard users on the same setting/dossier.
   // On transitions, start at the first enabled control; never focus hidden UI.
   if(page==='Game'){if(mission.active)fromSafehouse=false;return}
   // A long prior panel must not leave a freshly opened menu scrolled past its exit.
   $('main').scrollTop=nav.scrollTop=0
   const target=focusSelector&&nav.querySelector(focusSelector)
   const focus=target||nav.querySelector('button:not(:disabled),select:not(:disabled),input:not(:disabled)')
   focus?.focus({preventScroll:true});focus?.scrollIntoView?.({block:'nearest',inline:'nearest'})
 }
 function drawMenu(page){
   resultAnimation?.clear();resultAnimation=null
   const home=page==='Home',paused=page==='Paused',play=page==='Game'
   if(home||paused)back=page; if(home)fromSafehouse=false
   if(page===sim.ending||page.startsWith('Mission '))back='Home'
   change(page,back)
   document.body.className=play?'play':home?'home':paused?'panel paused':page==='Mission selection'||page==='Campaign archive'?'panel dossier':page==='Mission completed'||page==='Mission failed'?'panel result-page':'panel'
   $('main').hidden=play;$('#hud').hidden=!play
   const screen=$('#screenActions');if(screen)screen.dataset.visible=String(home||paused||play)
   $('#logo').hidden=!home;$('footer').hidden=!home
   $('h1').hidden=home;$('h1').textContent=page.toUpperCase()
   nav.className=home||paused?'':'wide';nav.replaceChildren()
   if(play)return
   if(home||paused){
    if(home){
     const saved=mission.hasResume,story=mission.storyProgress
     if(story&&story.next){
       button(story.completed||story.next.saved?'Continue story':'Play story',()=>tutorial?.needs()?tutorial.start(true):mission.startStory(cfg.missionLevel),true)
       const note=document.createElement('small');note.className='story-progress';note.textContent=tutorial?.needs()?'First play · guided tutorial before Crimson Dawn':story.completed+' / '+story.total+' story chapters completed · '+story.next.def.menu.name;nav.append(note)
     }
     if(story?.finished)button('View epilogue',()=>show('Campaign archive'),true)
     const warning=mission.entries?.find(e=>e.recoveryPending)||mission.entries?.find(e=>e.saveStatus&&e.saveStatus!=='saved')
     if(warning)appendSaveWarning(nav,warning.saveStatus,warning.recoveryPending)
     button('Continue',()=>mission.resume(),!story?.next&&saved).disabled=!saved
     button('Play mission',()=>show('Mission selection'),!story?.next&&!saved)
     button('Mission selection',()=>show('Mission selection'))
     if(mission.archive)button('Campaign archive',()=>show('Campaign archive'))
     button('Free exploration',()=>show('Game'))
     if(hub)button('Lantern safehouse',()=>hub.visit())
     button('Training facility',()=>show('Training'))
    }else{
     button('Resume',()=>show('Game'),true)
     if(mission.active){
       appendSaveWarning(nav,mission.run.saveStatus,mission.run.recoveryPending)
       button('Retry checkpoint',()=>mission.retry()).disabled=!mission.run.saved
       button('Restart mission',()=>mission.retry(true))
       button('Cancel mission',()=>{mission.run.cancel();show('Home')})
     }else if(tutorial?.active){button('Restart tutorial',()=>tutorial.restart());button('Skip tutorial',()=>tutorial.skip())}else button('Restart',()=>{change('Reset');show('Game')})
    }
    button('Settings',()=>show('Settings'))
    if(home){
     button('Controls',()=>show('Controls'))
     button('Credits',()=>show('Credits'))
    }else button('Main menu',()=>show('Home'))
    return
   }
   if(page==='Mission selection'){
     const {def,best}=mission.run,details=def.menu
     $('h1').innerHTML='<small>'+details.number+' &nbsp; / &nbsp; OPERATION</small>'+details.name
     nav.innerHTML='<small>'+details.location+' &nbsp; / &nbsp; '+(best?'Completed':'Unfinished')+' &nbsp; / &nbsp; Best '+best+' PTS</small><p>'+def.description+'</p><div class="plan">'+details.plan.map((step,i)=>String(i+1).padStart(2,'0')+' &nbsp; '+step).join('<br>')+'</div><label>Difficulty<select></select></label><div id="brief"></div>'
     const el=nav.querySelector('select')
     def.levels.forEach((l,i)=>el.add(new Option(l.name,i)))
     el.value=cfg.missionLevel
     el.onchange=()=>{
       cfg.missionLevel=+el.value;apply()
       const level=def.levels[cfg.missionLevel]
       $('#brief').textContent=(level.count?level.count+' drones':'No combat')+'    /    '+(def.runtime.timer?level.seconds+'s tuning bonus':'Untimed puzzles')+'    /    '+level.tolerance+' health'
     }
     el.onchange()
     if(mission.entries.length>1){
       const choices=document.createElement('div');choices.className='missionChoices';choices.setAttribute('aria-label','Operations');choices.setAttribute('role','group')
       nav.firstElementChild.after(choices)
       for(const entry of mission.entries){
         const choice=document.createElement('button')
         choice.textContent=entry.def.menu.number+' · '+entry.def.menu.name+(entry.available?'':' · Locked')
         choice.dataset.operation=entry.def.id
         choice.setAttribute('aria-pressed',String(entry.def.id===def.id));choice.disabled=!entry.available
         if(!entry.available)choice.title='Complete '+mission.entries.find(e=>e.def.id===entry.def.after)?.def.title+' first'
         choice.onclick=()=>{audio.click();if(mission.select(entry.def.id))show('Mission selection','[data-operation="'+entry.def.id+'"]')}
         choices.append(choice)
       }
       const locked=mission.entries.filter(e=>!e.available)
       if(locked.length){
         const entry=locked[0],note=document.createElement('small')
         const prerequisite=mission.entries.find(e=>e.def.id===entry.def.after)
         note.textContent='Complete '+prerequisite.def.menu.name+' to unlock '+entry.def.menu.name+'.'+(locked.length>1?' '+locked.length+' operations locked in sequence.':'')
         choices.append(note)
       }
       if(mission.run.mainSaved??mission.run.saved)button('Resume checkpoint',()=>mission.launch('standalone',{resume:true}))
       if(mission.run.replaySaved)button('Resume replay',()=>mission.launch('replay',{resume:true}))
     }
     appendSaveWarning(nav,mission.run.saveStatus,mission.run.recoveryPending)
     button(best?'Replay mission':'Start mission',()=>mission.launch(best?'replay':'standalone',{difficulty:cfg.missionLevel}),true)
     const hint=document.createElement('small')
     hint.textContent='Field assignments · Choose Free exploration from Home and press J.'
     nav.append(hint)
     if(mission.rewards){const note=document.createElement('small');note.textContent='Fresh-run loadout: '+mission.rewards.selected.name+' · Existing checkpoints keep their saved equipment.';nav.append(note)}
     if(fromSafehouse&&hub){
       const prep=hub.choice();if(prep){const note=document.createElement('small');note.textContent='Preparation: '+prep.title;nav.append(note)}
       const story=hub.story?.();if(story){const note=document.createElement('small');note.textContent=story;nav.append(note)}
       button('Return to Lantern',()=>{fromSafehouse=false;hub.back()})
     }else button('Cancel',()=>show('Home'))
     return
   }
   if(page==='Campaign archive'){
     const archive=mission.archive
     nav.classList.add('campaignArchive')
     const summary=document.createElement('p');summary.textContent=archive.completed+' / '+archive.rows.length+' operations completed. '+archive.epilogue;nav.append(summary)
     for(const row of archive.rows){
       const card=document.createElement('article'),title=document.createElement('h2'),details=document.createElement('p'),outcomes=document.createElement('p')
       title.textContent=row.title+' · '+row.status
       details.textContent='Original: '+row.original+' · Best '+row.best+' PTS'
       outcomes.textContent='Observed outcomes: '+(row.outcomes.length?row.outcomes.join(' • '):'None recorded')
       card.append(title,details,outcomes);nav.append(card)
     }
     button('Main menu',()=>show('Home'),true);return
   }
   if(page==='Mission completed'||page==='Mission failed'){
     const {run,score:s}=mission
     const win=page==='Mission completed'
     nav.classList.add('results')
     const durable=run.saveStatus==='saved'&&!run.recoveryPending
     const target=win&&durable?resolveLegacyResult(mission.entries,{
       finishedId:run.def.id,difficulty:run.data.level,
       intent:mission.continuous?'story':run.replaying?'replay':'standalone'
     }):null
     const ending=target?.kind==='ending'
     const title=document.createElement('small')
     title.textContent=[run.def.title,run.def.levels[run.data.level].name,...(ending?['STORY COMPLETE']:[])].join('    /    ')
     nav.append(title)
     appendSaveWarning(nav,run.saveStatus,run.recoveryPending)
     const resultActions=document.createElement('div');resultActions.className='resultActions';nav.append(resultActions)
     const resultRecap=document.createElement('div');resultRecap.className='resultRecap'
     if(win){
       if(target?.kind==='operation')button('Continue story',()=>mission.startStory(run.data.level),true,resultActions)
       if(ending)button('View epilogue',()=>show('Campaign archive'),true,resultActions)
       if(durable)button('Replay mission',()=>mission.launch('replay',{difficulty:run.data.level}),false,resultActions)
     }else{
       if(run.saved)button('Retry checkpoint',()=>mission.retry(),true,resultActions)
       button('Restart mission',()=>mission.retry(true),!run.saved,resultActions)
     }
     button('Main menu',()=>show('Home'),win&&!durable,resultActions)
     if(win){
       const recap=document.createElement('details'),summary=document.createElement('summary')
       summary.textContent='Score recap · '+s.total+' pts'
       recap.append(summary)
       const grade=document.createElement('strong')
       grade.textContent=s.rating;recap.append(grade)
       for(const [name,value] of [['Loot score',s.loot],['Objectives',s.count+' / '+s.required],['Optional goals',s.opts+' / '+s.optional],['Completion time',clock(run.data.elapsed)],['Arcade score',run.data.arcade],['Bonus points',s.opts*run.def.bonus],['Total points',s.total],[durable?'Personal best':'Session best',run.best]]){
         const row=document.createElement('div'),amount=document.createElement('b')
         row.className='row';amount.textContent=value;row.append(name,amount);recap.append(row)
       }
       if(mission.rewards){const reward=document.createElement('p');reward.textContent=(mission.lastAward?'Earned '+mission.lastAward+' archive seals · ':'')+mission.rewards.tokens+' seals available';recap.append(reward)}
       resultRecap.append(recap)
       if(!ending&&mission.archive)button('Campaign archive',()=>show('Campaign archive'),false,resultActions)
       if(effectSettings(cfg,motion.matches))resultAnimation=resultFX(grade)
     }else{
       const note=document.createElement('p')
       note.textContent=mission.placementIssue||('The swarm exhausted Wren’s energy.'+(run.saved?' Your fragments are safe at the checkpoint.':''))
       resultRecap.append(note)
     }
     if(hub)button('Return to Lantern',()=>hub.visit(),false,resultActions)
     nav.append(resultRecap)
     return
   }
   if(page==='Training'){
     nav.classList.add('trainingMenu')
     briefing(nav,cfg,apply,records)
     button('Start training',()=>{change('Train');show('Game')},true)
     if(tutorial)button('Replay first-play tutorial',()=>tutorial.start(false))
     button('Survival · 3 waves',()=>{change('Survival');show('Game')})
     button('Echo remix · 3 phases',()=>{change('Remix');show('Game')})
   }
   if(page===sim.ending&&!mission.active){
     nav.innerHTML='<small>FOUNDRY &nbsp; / &nbsp; '+sim.level.name+(sim.survivalWave?' · Wave '+sim.survivalWave+'/3':'')+'</small><p>'+sim.score+' PTS &nbsp; / &nbsp; '+clock(sim.time)+' &nbsp; / &nbsp; '+sim.remaining+' drones left</p>'
     const remix=sim.remix?.view(),record=records.result
     if(remix){const summary=document.createElement('p');summary.textContent='Echo remix · '+remix.completed+'/3 phases cleared · '+remix.goals+'/3 optional resonance goals · no standard record changes';nav.append(summary)}
     if(!remix&&record&&page==='Training complete'){
       const personal=document.createElement('section');personal.className='foundryRecords';personal.setAttribute('aria-label','Personal records')
       for(const [title,value] of [[record.newScore?'New best score':'Best score',record.bestScore.toLocaleString('en-US')+' pts'],[record.newTime?'New fastest time':'Fastest time',recordTime(record.fastest)]]){
         const row=document.createElement('p'),label=document.createElement('span'),best=document.createElement('b');label.textContent=title;best.textContent=value;row.append(label,best);personal.append(row)
       }
       nav.append(personal)
     }
     button('Restart',()=>{change(sim.remix?'Remix':sim.survivalWave?'Survival':'Train');show('Game')},true)
     button('Main menu',()=>show('Home'))
     return
   }
   if(page==='Settings'){nav.classList.add('settings');options()}
   if(page==='Controls')nav.classList.add('bindings')
   if(page==='Controls')for(let [a,k] of [['Move','W A S D'],['Look','MOUSE / DRAG'],['Walk','LEFT ALT'],['Sprint','SHIFT'],['Jump','SPACE'],['Crouch','CTRL / C'],['Talk / interact','E'],['Field journal','J'],['Lantern safehouse','B'],['Switch crew at Lantern','X'],['Crew field insight','G'],['Crew radio','H'],['Outside coordinator link','T'],['Vale hold / follow','V'],['Choose / leave','ARROWS · ENTER · ESC'],['Prism reset','R'],['Aim','RIGHT MOUSE'],['Arcade attack','LEFT MOUSE'],['Recharge','R'],['Shoulder','Q'],['Equipment','1 · 2 · 3'],['Pause','ESC'],['Skip scene','SPACE'],['Focus on echo','HOLD F']])nav.innerHTML+='<div class="row">'+a+'<b>'+k+'</b></div>'
   if(page==='Controls'&&tutorial)button('Replay first-play tutorial',()=>tutorial.start(false),true)
   if(page==='Credits')nav.innerHTML='<p>THE GRAND HEIST<br>Meridian City &nbsp; / &nbsp; Meridian Archive</p><p>Original environment, Wren character and score created for this project.<br>Built with Three.js, Rapier, Blender and Vite.</p>'
   button('Back',()=>show(back))
 }
 return {show,tick(dt){if(!resultAnimation)return;if(!effectSettings(cfg,motion.matches)){resultAnimation.clear();resultAnimation=null}else{resultAnimation.tick(dt);if(!resultAnimation.active)resultAnimation=null}},fromSafehouse(){fromSafehouse=true;show('Mission selection')},back:()=>{if(fromSafehouse&&hub){fromSafehouse=false;hub.back()}else show(back)}}
}
