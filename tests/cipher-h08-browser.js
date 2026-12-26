// Uses actual menu, choice panel, touch runtime and storage in a real browser.
// World rendering is not booted: this is the bounded DOM/control layout fixture.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const html=(await readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script type="module"[^>]*><\/script>/,'')
const server=await createServer({cacheDir:'/tmp/cipher-h08-ui-vite-'+(process.env.CIPHER_H08_CASE||'matrix'),server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'cipher-h08-fixture',configureServer(s){s.middlewares.use('/__cipher_h08',(req,res)=>{res.setHeader('Content-Type','text/html');res.end(html)})}}]})
let browser
const cases=[['568',{width:568,height:320},true,true],['780',{width:780,height:390},true,true],['844',{width:844,height:390},true,true],['desktop',{width:1280,height:720},false,false],['hybrid',{width:780,height:390},true,false]]
const selected=process.env.CIPHER_H08_CASE
try{
 await server.listen()
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/__cipher_h08'
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-zygote','--mute-audio','--disable-dev-shm-usage']}:{channel:'chrome'})
 for(const [name,viewport,hasTouch,isMobile] of cases.filter(x=>!selected||x[0]===selected)){
   const page=await browser.newPage({viewport,hasTouch,isMobile,deviceScaleFactor:1})
   page.setDefaultTimeout(20000)
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   const inset=hasTouch?{left:24,right:16,top:6,bottom:12}:{left:0,right:0,top:0,bottom:0}
   await page.addInitScript(()=>{
     if(sessionStorage.getItem('cipher-h08-seed'))return
     sessionStorage.setItem('cipher-h08-seed','1')
     localStorage.setItem('meridian-settings',JSON.stringify({quality:0,mouse:1.4,subtitles:0,volume:0,controlProfile:2,touchAimMode:1,leftHanded:2,textScale:175}))
     localStorage.setItem('meridian.field.v1','old field')
     localStorage.setItem('meridian.mission.v1.crimson-dawn.best','12345')
   })
   const mount=()=>page.evaluate(async inset=>{
     const {menu}=await import('/src/ui/menu.js')
     const {loadSettings,saveSettings,applyUISettings}=await import('/src/settings.js')
     const {missionChoicePanel}=await import('/src/ui/mission-choice.js')
     const {touchControls}=await import('/src/ui/touch.js')
     const {actionOwners}=await import('/src/input/actions.js')
     await import('/src/missions/mission.css');await import('/src/ui/social.css')
     const root=document.querySelector('#gameRoot')
     for(const [side,value] of Object.entries(inset))root.style.setProperty('--safe-'+side,value+'px')
     document.querySelector('#load').hidden=true
     document.querySelector('#screenActions').hidden=false
     const cfg=loadSettings(0),audio={start(){},click(){}},mission={hasResume:false}
     const ui=menu(cfg,()=>{},audio,()=>saveSettings(cfg),{ending:''},mission)
     const canvas=document.createElement('canvas');root.prepend(canvas)
     const edges=[]
     const active=actionOwners(code=>edges.push([code,true]),(code,cancelled)=>edges.push([code,false,cancelled]))
     const pad=touchControls(canvas,()=>{},active,undefined,{enabled:()=>true,aimMode:()=>cfg.touchAimMode})
     const showChoice=()=>{
       ui.show('Game');pad('')
       document.body.classList.add('solving')
       const panel=document.createElement('section');panel.id='challenge';panel.setAttribute('role','dialog');root.append(panel)
       const objective={text:'The archive offers a public mural, a personal memory and a choice to return later. Read the full decision and choose the route you want to preserve.',options:['public','personal'],choiceLabels:{public:'Preserve the public artwork and return it to the archive',personal:'Preserve the personal memories and follow the recorded story'}}
       const choice=missionChoicePanel(panel,objective,audio,value=>{window.decision=value;panel.remove();document.body.classList.remove('solving')})
       document.addEventListener('keydown',e=>{if(panel.isConnected)choice.key(e)})
       choice.show()
     }
     const showResult=()=>{
       const def={id:'cipher-fixture',title:'Crimson Dawn',levels:[{name:'Easy'}],bonus:600}
       const run={def,data:{level:0,elapsed:191,arcade:320},saveStatus:'saved',recoveryPending:false,best:12345,saved:false}
       Object.assign(mission,{run,entries:[{def,available:true,best:12345},{def:{id:'next'},available:true,best:0}],score:{total:12345,loot:9200,count:12,required:12,opts:2,optional:2,rating:'S'},startStory:level=>window.resultContinued=level,launch(){}})
       cfg.fx=0;pad('');ui.show('Mission completed')
     }
     window.fixture={cfg,ui,pad,edges,applyUISettings,showChoice,showResult}
     ui.show('Home')
   },inset)
   const button=n=>page.getByRole('button',{name:n,exact:true})
   const control=n=>page.getByLabel(n,{exact:true})
   const click=async n=>hasTouch?button(n).tap():button(n).click()
   const capture=async suffix=>{if(process.env.QA_CAPTURE_DIR){await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true});await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+name+'-'+suffix+'.png'})}}
   const assertTarget=async(locator,label)=>{
     await locator.scrollIntoViewIfNeeded()
     const b=await locator.boundingBox()
     assert(b&&b.width>=47.99&&b.height>=47.99,name+' '+label+' target '+JSON.stringify(b))
     assert(b.x>=inset.left+7&&b.y>=inset.top+7&&b.x+b.width<=viewport.width-inset.right-7&&b.y+b.height<=viewport.height-inset.bottom-7,name+' '+label+' clipped '+JSON.stringify(b))
     assert(await locator.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),name+' '+label+' obscured')
   }
   const noHorizontal=()=>page.evaluate(()=>{const main=document.querySelector('main'),nav=main.querySelector('nav');return main.scrollWidth<=main.clientWidth+1&&nav.scrollWidth<=nav.clientWidth+1})
   const hitLayout=async(mode,mirrored,expanded=false)=>{
     const d=await page.evaluate(()=>{
       const box=el=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}}
       const hit=el=>{const r=box(el);return el.contains(document.elementFromPoint(r.x+r.w/2,r.y+r.h/2))}
       const read=sel=>[...document.querySelectorAll(sel)].filter(el=>!el.closest('[hidden]')).map(el=>({...box(el),code:el.dataset.control||'more',hit:hit(el),labelFits:el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1}))
       return {joystick:box(document.querySelector('.virtualJoystick')),primary:read('.primaryActions button'),movement:read('.movementActions button'),secondary:read('.secondaryActions button'),sheet:document.querySelector('.secondaryActions')?{...box(document.querySelector('.secondaryActions')),scroll:document.querySelector('.secondaryActions').scrollHeight,client:document.querySelector('.secondaryActions').clientHeight}:null,viewport:[innerWidth,innerHeight]}
     })
     const primary=[...d.primary,...d.movement]
     for(const t of primary){
       assert(t.w>=47.99&&t.h>=47.99,name+' '+mode+' target too small '+JSON.stringify(t))
       assert(t.hit,name+' '+mode+' obscured '+JSON.stringify(t))
       assert(t.labelFits,name+' '+mode+' label clipped '+JSON.stringify(t))
       assert(t.x>=inset.left+7&&t.y>=inset.top+7&&t.right<=viewport.width-inset.right-7&&t.bottom<=viewport.height-inset.bottom-7,name+' '+mode+' outside safe margins '+JSON.stringify(t))
     }
     assert(d.joystick.w>=96&&d.joystick.h>=96)
     assert(mirrored?d.joystick.x>viewport.width*.5:d.joystick.right<viewport.width*.5,name+' grip did not mirror')
     const center={x:viewport.width*.3,right:viewport.width*.7,y:viewport.height*.25,bottom:viewport.height*.75}
     const intersects=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y
     for(const t of [...primary,d.joystick])assert(!intersects(t,center),name+' '+mode+' primary occupied central look zone '+JSON.stringify(t))
     const groups=[d.primary,d.movement,d.secondary]
     for(const group of groups)for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
       const a=group[i],b=group[j]
       assert(a.x-b.right>=7||b.x-a.right>=7||a.y-b.bottom>=7||b.y-a.bottom>=7,name+' spacing '+JSON.stringify([a,b]))
     }
     if(expanded){
       assert(d.secondary.length>=3)
       for(const t of d.secondary)assert(!intersects(t,center),name+' secondary sheet occupied center '+JSON.stringify(t))
       for(const t of d.secondary)for(const other of [...primary,d.joystick])assert(!intersects(t,other),name+' secondary overlaps live control')
       // If compact sheet scrolls, evaluate each action after bringing it
       // into view. The runtime's primary row must remain untouched.
       for(const b of await page.locator('.secondaryActions button:not([hidden])').all()){
         await b.scrollIntoViewIfNeeded()
         const r=await b.boundingBox()
         assert(r.width>=47.99&&r.height>=47.99)
         assert(await b.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1),name+' sheet label clipped')
         assert(await b.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),name+' sheet action not reachable')
       }
     }
     return d
   }
   await page.goto(url);await mount()
   assert.equal(await page.locator('#gameRoot').getAttribute('data-left-handed'),'false')
   assert.equal(await page.locator('#gameRoot').getAttribute('data-text-scale'),'100')
   await assertTarget(button('Settings'),'Home Settings');await click('Settings')
   const text=control('Text scale'),grip=control('Left-handed controls')
   await assertTarget(text,'Text scale');await assertTarget(grip,'Grip layout')
   const font100=await grip.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))
   await grip.selectOption('1');await text.selectOption('200')
   assert.equal(await page.locator('#gameRoot').getAttribute('data-left-handed'),'true')
   assert.equal(await page.locator('#gameRoot').evaluate(el=>getComputedStyle(el).getPropertyValue('--ui-text-scale').trim()),'2')
   assert.equal(await grip.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)),font100*2)
   if(!await noHorizontal()){
     console.log('overflow diagnostics',await page.evaluate(()=>{
       const main=document.querySelector('main'),nav=main.querySelector('nav')
       return {main:[main.scrollWidth,main.clientWidth],nav:[nav.scrollWidth,nav.clientWidth],wide:[...nav.querySelectorAll('*')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>({tag:x.tagName,text:x.textContent.slice(0,70),w:x.clientWidth,scroll:x.scrollWidth,rect:x.getBoundingClientRect().toJSON()}))}
     }))
     await capture('settings-overflow')
   }
   assert(await noHorizontal(),name+' 200% Settings horizontal overflow')
   await text.evaluate(el=>{el.value='175';el.dispatchEvent(new Event('change',{bubbles:true}))})
   assert.equal(await text.inputValue(),'200','invalid native selection must preserve valid preference')
   await assertTarget(button('Back'),'Settings Back');await capture('settings-200');await click('Back')
   assert(await noHorizontal(),name+' 200% Home horizontal overflow')
   await assertTarget(button('Free exploration'),'Home Free exploration')
   // Actual persistent UI must reapply preferences after reload.
   await page.reload();await mount()
   assert.equal(await page.locator('#gameRoot').getAttribute('data-left-handed'),'true')
   assert.equal(await page.locator('#gameRoot').getAttribute('data-text-scale'),'200')
   await click('Settings');assert.equal(await grip.inputValue(),'1');assert.equal(await text.inputValue(),'200')
   await click('Back')
   await page.evaluate(()=>{fixture.ui.show('Paused')})
   await assertTarget(button('Resume'),'Pause Resume');await assertTarget(button('Main menu'),'Pause Main menu')
   await click('Settings');await assertTarget(button('Reset layout'),'Reset layout');await click('Reset layout')
   assert.equal(await grip.inputValue(),'0');assert.equal(await text.inputValue(),'100')
   assert.equal(await page.locator('#gameRoot').getAttribute('data-left-handed'),'false')
   assert.equal(await page.locator('#gameRoot').getAttribute('data-text-scale'),'100')
   await click('Back');await click('Resume')
   await page.evaluate(()=>fixture.pad('mission-combat'))
   const initial=await hitLayout('combat 100 normal',false)
   const aim=page.getByRole('button',{name:'Aim',exact:true})
   const before=await aim.boundingBox()
   const more=page.locator('[data-h08-more]')
   await (hasTouch?more.tap():more.click())
   const expanded=await hitLayout('combat 100 expanded',false,true)
   assert.deepEqual(await aim.boundingBox(),before,'opening More must not move primary')
   await capture('expanded-100');await (hasTouch?more.tap():more.click())
   await page.evaluate(()=>{fixture.cfg.leftHanded=1;fixture.cfg.textScale=200;fixture.applyUISettings(fixture.cfg)})
   const mirrored=await hitLayout('combat 200 left',true)
   await (hasTouch?more.tap():more.click())
   const large=await hitLayout('combat 200 expanded left',true,true)
   await capture('expanded-200-left')
   await (hasTouch?more.tap():more.click())
   await page.evaluate(()=>fixture.pad('tour',false,true,true,true))
   await hitLayout('tour 200 left',true)
   await page.evaluate(()=>fixture.showChoice())
   assert.equal(await page.getByRole('dialog',{name:'Story decision'}).count(),1)
   const decide=button('Decide later')
   await assertTarget(decide,'Choice exit at 200%')
   await assertTarget(button('Preserve the personal memories and follow the recorded story'),'Choice option at 200%')
   assert(await page.locator('#challenge .missionChoice').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   await capture('choice-200')
   await decide.focus();await page.keyboard.press('Tab')
   assert(await button('Preserve the public artwork and return it to the archive').evaluate(el=>document.activeElement===el))
   await page.keyboard.press('Escape')
   assert.equal(await page.evaluate(()=>window.decision),null)
   if(!process.env.CIPHER_H08_SKIP_RESULT&&(name==='568'||name==='desktop')){
     await page.evaluate(()=>fixture.showResult())
     const next=button('Continue story')
     assert(await next.evaluate(el=>el.closest('.resultActions')!==null))
     assert(await page.locator('.resultRecap details').count()===1)
     await assertTarget(next,'Result Continue story at 200%')
     const summary=page.locator('.resultRecap summary')
     await summary.scrollIntoViewIfNeeded()
     console.log('result geometry',await page.evaluate(()=>{
       const rect=el=>el.getBoundingClientRect().toJSON(),s=document.querySelector('.resultRecap summary'),r=s.getBoundingClientRect()
       return {main:rect(document.querySelector('main')),nav:rect(document.querySelector('nav.results')),actions:rect(document.querySelector('.resultActions')),recap:rect(document.querySelector('.resultRecap')),summary:rect(s),atCenter:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,180)}
     }))
     await assertTarget(summary,'Result recap disclosure at 200%')
     await summary.click()
     const recap=page.locator('.resultRecap')
     await recap.evaluate(el=>{el.scrollTop=el.scrollHeight})
     await assertTarget(next,'Result Continue after recap scroll')
     await click('Continue story')
     assert.equal(await page.evaluate(()=>window.resultContinued),0)
   }
   const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian-settings')))
   assert.equal(persisted.leftHanded,0);assert.equal(persisted.textScale,100)
   assert.equal(persisted.controlProfile,2);assert.equal(persisted.touchAimMode,1);assert.equal(persisted.mouse,1.4);assert.equal(persisted.subtitles,0)
   assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.field.v1')),'old field')
   assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.best')),'12345')
   assert.deepEqual(errors,[])
   console.log('PASS H08 actual settings, menu/choice, mirrored primary spacing/center and reachable sheet',name,JSON.stringify({initial,expanded,mirrored,large}))
   await page.close()
 }
}finally{try{await browser?.close()}finally{await server.close()}}
