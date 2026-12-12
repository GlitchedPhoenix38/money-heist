import {existsSync} from 'node:fs'
import {join} from 'node:path'

import {readFileSync,writeFileSync,unlinkSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
const file='.server.json',mode=process.argv[2]
function open(url){
 if(mode!=='play')return
 const id=randomUUID()
 const target=url+'?launch='+id
 function launch(bin,args){
   const p=spawn(bin,args,{windowsHide:bin==='cmd.exe',stdio:'ignore',timeout:7500})
   p.on('exit',code=>{if(code)console.warn('Browser launcher exited with code '+code)})
   p.on('error',e=>console.error('Browser launch failed:',e.message))
   p.unref()
 }
 launch('cmd.exe',['/d','/c','start',target])
 setTimeout(async()=>{
  const check=()=>fetch(url+'__opened/'+id).then(r=>r.status===204).catch(()=>false)
  if(await check())return
  const chrome=join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe')
  if(existsSync(chrome)&&await existing()){
    console.log('No response from the default browser. Opening Chrome.')
    try{
      const {chromium}=await import('playwright-core')
      const browser=await chromium.launch({channel:'chrome',headless:false})
      const page=await browser.newPage({viewport:null})
      // The server may belong to another Play Game window.
      // Close only this temporary preview when that instance is stopped.
      const instance=JSON.parse(readFileSync(file)).token
      const watch=setInterval(async()=>{
        try{
          if(JSON.parse(readFileSync(file)).token===instance)return
        }catch{}
        await browser.close().catch(()=>{})
      },1500)
      browser.on('disconnected',()=>clearInterval(watch))
      page.on('close',()=>browser.close().catch(()=>{}))
      await page.goto(target)
      await page.getByRole('button',{name:'Play mission',exact:true}).waitFor({timeout:35000})
      await page.getByRole('button',{name:'Training facility',exact:true}).waitFor({timeout:10000})
      console.log('Chrome verified Play mission and Training facility.')
    }catch(e){console.error('Could not verify Chrome preview: '+e.message)}
    setTimeout(async()=>{if(!await check())console.error('Browser did not connect. Open '+url)},7000)
  }else console.warn('If your browser did not open, visit '+url)
 },4500)
}
async function existing(){
 try{
  const {url,token}=JSON.parse(readFileSync(file))
  if(!/^http:\/\/127\.0\.0\.1:\d+\/$/.test(url))return
  const resp=await fetch(url+'__meridian',{method:'POST',headers:{'x-instance':token,'x-stop':String(mode==='stop')},signal:AbortSignal.timeout(2200)})
  if(await resp.text()==='Meridian ready')return url
 }catch{}
}
const found=await existing()
if(mode==='stop'){
 if(found){
   for(let i=0;i<60&&existsSync(file);i++)await new Promise(r=>setTimeout(r,100))
   if(existsSync(file))throw new Error('The project server did not confirm shutdown in time.')
   console.log('Project server stopped.')
 }else console.log('No active project server.')
}
else if(found){console.log('Already running at '+found);open(found)}
else{
 const token=randomUUID()
 const {createServer}=await import('vite')
 const app=await createServer({server:{host:'127.0.0.1',port:5197,strictPort:true,fs:{deny:['.server*','**/.git/**','.env*','*.pem','*.crt']}},
 plugins:[{name:'meridian',transformIndexHtml(html){
  return html.replace('</body>',`<script type="module">
   if(location.search.startsWith('?launch=')){
     const timer=setInterval(()=>{if(document.querySelector('#load')?.hidden){
      clearInterval(timer);fetch('./__ready',{method:'POST'})
     }},250)
   }
  </script></body>`)
 },configureServer(server){
  const visits=new Set()
  server.middlewares.use((req,res,next)=>{
   if(req.url==='/__ready'){console.log('Main menu rendered in browser.');res.writeHead(204);res.end();return}
   if(req.url.startsWith('/?launch=')){
    if(visits.size>=64)visits.delete(visits.values().next().value)
    visits.add(req.url.slice(9));console.log('Browser connected to the game.')
   }
   if(req.url.startsWith('/__opened/')){
    res.writeHead(visits.has(req.url.slice(10))?204:404);res.end();return
   }
   next()
  })
  server.middlewares.use('/__meridian',(req,res)=>{
   if(req.method!=='POST'||req.headers['x-instance']!==token){res.writeHead(403);res.end();return}
   res.end('Meridian ready')
   if(req.headers['x-stop']==='true')setTimeout(async()=>{await app.close();process.exit()},80)
  })
 }}]})
 await app.listen()
 const url=app.resolvedUrls.local[0].replace('localhost','127.0.0.1')
 writeFileSync(file,JSON.stringify({url,token}))
 process.on('exit',()=>{try{if(JSON.parse(readFileSync(file)).token===token)unlinkSync(file)}catch{}})
 console.log('The Grand Heist Stage 4 ready at '+url+'  |  Use Stop Game.bat to close.')
 open(url)
}