import './study.css'

// One local original Art Deco sunrise, split into nine aligned canvas
// crops by CSS. No imported artwork or network request.
function mosaicArt(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=600
 const g=canvas.getContext('2d')
 const sky=g.createLinearGradient(0,0,0,600)
 sky.addColorStop(0,'#101d32');sky.addColorStop(.55,'#35505a');sky.addColorStop(.73,'#bc7654');sky.addColorStop(1,'#172e38')
 g.fillStyle=sky;g.fillRect(0,0,600,600)
 const brass=g.createLinearGradient(60,40,550,480)
 brass.addColorStop(0,'#a97838');brass.addColorStop(.43,'#ffe5a4');brass.addColorStop(.7,'#be8c4b');brass.addColorStop(1,'#f8d593')
 const cx=300,cy=262
 // Repeating radial facets recall the existing Meridian mosaic.
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12,r=i%3===0?240:203,w=i%3===0?.026:.016
   g.beginPath()
   g.moveTo(cx+Math.cos(a-w)*128,cy+Math.sin(a-w)*128)
   g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)
   g.lineTo(cx+Math.cos(a+w)*128,cy+Math.sin(a+w)*128)
   g.closePath();g.fillStyle=i%2?'#d2a76c':brass;g.fill()
 }
 function ring(r,width,style){
   g.beginPath();g.arc(cx,cy,r,0,Math.PI*2)
   g.strokeStyle=style;g.lineWidth=width;g.stroke()
 }
 ring(124,3,brass);ring(135,2,'#e1b77d');ring(238,1.5,brass)
 const sun=g.createRadialGradient(cx-30,cy-35,10,cx,cy,120)
 sun.addColorStop(0,'#fff0c1');sun.addColorStop(.62,'#f5c17e');sun.addColorStop(1,'#b76b45')
 g.beginPath();g.arc(cx,cy,120,0,Math.PI*2);g.fillStyle=sun;g.fill()
 // Layered original skyline and river: asymmetric silhouettes make the
 // nine crops recognizable even without their positional labels.
 for(const [color,base,roofs] of [
   ['#304852',416,[70,104,86,130,77,120,61,101,86,134,71]],
   ['#172f39',452,[92,139,60,112,82,67,124,73,106,55,95]]
 ]){
   g.fillStyle=color
   for(let i=0;i<roofs.length;i++){
     const x=19+i*52,h=roofs[i],top=base-h
     g.fillRect(x,top,50,h)
     if(i%3===0)g.fillRect(x+15,top-14,20,14)
     if(color==='#172f39')for(let row=0;row<Math.floor(h/22);row++)for(let k=0;k<3;k++){
       if((i+row+k)%4) {g.fillStyle='#b8935b';g.fillRect(x+8+k*13,top+10+row*22,3,9);g.fillStyle=color}
     }
   }
 }
 g.fillStyle='#132b36';g.fillRect(0,452,600,148)
 g.strokeStyle=brass;g.lineWidth=2
 for(let i=0;i<8;i++){
   const y=464+i*15,half=85+i*25
   g.beginPath();g.moveTo(cx-half,y);g.lineTo(cx-20-i*6,y);g.moveTo(cx+5+i*2,y);g.lineTo(cx+half,y);g.stroke()
 }
 g.strokeStyle=brass;g.lineWidth=5;g.strokeRect(12,12,576,576)
 g.lineWidth=1.5;g.strokeRect(23,23,554,554)
 for(const [x,y,sx,sy] of [[29,29,1,1],[571,29,-1,1],[29,571,1,-1],[571,571,-1,-1]]){
   g.strokeStyle=brass;g.lineWidth=3
   for(let i=0;i<3;i++){
     g.beginPath();g.moveTo(x,y+sy*i*9);g.lineTo(x+sx*(44-i*9),y+sy*i*9);g.lineTo(x+sx*(44-i*9),y);g.stroke()
   }
 }
 return 'url("'+canvas.toDataURL('image/png')+'")'
}
const locations=['upper left','upper center','upper right','middle left','center','middle right','lower left','lower center','lower right']

export function studyPanel(panel,study,audio,close){
 let art='',tiles=[],message,moves,restart
 function draw(){
   const s=study.state
   for(let i=0;i<tiles.length;i++){
     const b=tiles[i],value=s.tiles[i]
     b.firstElementChild.style.backgroundPosition=(value%3*50)+'% '+(Math.floor(value/3)*50)+'%'
     b.setAttribute('aria-label','Mosaic piece: '+locations[value]+' of the reference, currently '+locations[i])
     b.setAttribute('aria-pressed',String(i===s.selected))
     b.disabled=s.solved
   }
   message.textContent=s.message;moves.textContent=s.moves+' '+(s.moves===1?'swap':'swaps')
   if(s.solved){message.classList.add('restored');restart.focus()}
   else message.classList.remove('restored')
 }
 function pick(i){if(study.pick(i)){audio.click();draw();if(!study.state.solved)tiles[i].focus()}}
 function reset(){study.restart();audio.click();draw();tiles[0].focus()}
 function show(){
   if(!art)art=mosaicArt()
   panel.innerHTML='<article class="study" role="document"><header><small>GOLD GALLERY / OPTIONAL STUDY</small><h2>Sunrise Study</h2><div class="studyStatus"><span id="studyMoves"></span><span id="studyMessage" role="status" aria-live="polite"></span></div></header><div class="studyLayout"><div class="studyBoard" role="group" aria-label="Nine mosaic pieces"></div><aside class="studyGuide"><div class="studyReference" role="img" aria-label="Reference mosaic, a gold sun over a dark geometric skyline and river"></div><strong>Reference</strong><p>Match the image by swapping neighboring pieces. Select with the mouse or number keys 1–9.</p></aside></div><footer class="studyCommands"><button type="button" class="studyReset">R · Reset mosaic</button><button type="button" class="studyExit">Exit study</button></footer></article>'
   panel.setAttribute('aria-label','Sunrise Study');panel.setAttribute('aria-modal','true')
   const board=panel.querySelector('.studyBoard')
   panel.querySelector('.studyReference').style.backgroundImage=art
   message=panel.querySelector('#studyMessage');moves=panel.querySelector('#studyMoves')
   restart=panel.querySelector('.studyReset');restart.onclick=reset
   panel.querySelector('.studyExit').onclick=()=>{audio.click();close()}
   tiles=[]
   for(let i=0;i<9;i++){
     const tile=document.createElement('button'),picture=document.createElement('span')
     tile.type='button';tile.className='studyTile';tile.dataset.key=String(i+1)
     picture.setAttribute('aria-hidden','true');picture.style.backgroundImage=art
     tile.append(picture);tile.onclick=()=>pick(i);tiles.push(tile);board.append(tile)
   }
   draw()
   if(!study.state.solved)tiles[Math.max(0,study.state.selected)].focus()
 }
 function key(e){
   const k=e.code
   e.preventDefault()
   if(e.repeat)return
   if(k==='Escape'){close();return}
   if(k==='KeyR'){reset();return}
   if(/^Digit[1-9]$/.test(k)){pick(Number(k.slice(-1))-1);return}
   const controls=[...panel.querySelectorAll('button:not(:disabled)')],i=controls.indexOf(document.activeElement)
   if(!controls.length)return
   if(['Enter','Space','KeyE'].includes(k)){controls[Math.max(i,0)].click();return}
   if(k==='Tab'){
     controls[i<0?(e.shiftKey?controls.length-1:0):(i+(e.shiftKey?-1:1)+controls.length)%controls.length].focus();return
   }
   const step={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[k]
   if(!step)return
   const t=tiles.indexOf(document.activeElement)
   if(t>=0&&!study.state.solved){
     const x=Math.max(0,Math.min(2,t%3+step[0])),y=Math.max(0,Math.min(2,Math.floor(t/3)+step[1]))
     tiles[y*3+x].focus()
   }else controls[(i+(step[0]+step[1])+controls.length)%controls.length].focus()
 }
 return {show,key}
}
