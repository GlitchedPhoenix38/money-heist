// Reach both new interactions entirely by keyboard from the normal spawn.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const p=await browser.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const key=k=>p.keyboard.press(k)
async function go(k,fn){
 await p.keyboard.down(k)
 try{await p.waitForFunction(fn,null,{timeout:7500})}
 finally{await p.keyboard.up(k)}
 await p.waitForTimeout(300)
}
try{
 await p.goto('http://127.0.0.1:5197/?test')
 await p.getByRole('button',{name:'Free exploration'}).click()
 await go('d',()=>qa.hero.p.x>6.52)
 await go('w',()=>qa.hero.p.z<8.71)
 await go('d',()=>qa.hero.p.x>8.14)
 await key('e')
 await p.getByRole('button',{name:'Trio'}).waitFor({timeout:3000})
 await key('Escape')
 await go('w',()=>qa.hero.p.z<8.27)
 await go('d',()=>qa.hero.p.x>10.16)
 await go('s',()=>qa.hero.p.z>10.33)
 await key('e')
 await p.locator('.speech').waitFor({timeout:3000})
 console.log('walk to crew',await p.locator('#social h2').textContent())
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await p.getByRole('button',{name:'Resume'}).click()
 await p.waitForTimeout(450)
 assert.equal(await p.evaluate(()=>qa.state),'Game')
 assert.deepEqual(errors,[])
 console.log('Keyboard route, puzzle, conversation and focus pause passed')
}finally{
 console.log(await p.evaluate(()=>[qa.hero.p,qa.state,document.querySelector('#prompt').textContent]),errors)
 await browser.close()
}