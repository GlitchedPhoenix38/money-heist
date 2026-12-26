import {fullscreenController} from './fullscreen.js'
import {gameRoot} from './viewport.js'
// Same-document notifications only. No third-party code, remote messages or data.
export class Standalone {
  #ready=false
  #active=false
  ready(){
    if(this.#ready)return
    this.#ready=true
    document.dispatchEvent(new Event('meridian:ready'))
  }
  playing(value){
    const active=Boolean(value&&this.#ready&&!document.hidden)
    if(active===this.#active)return
    this.#active=active
    document.dispatchEvent(new Event(active?'meridian:play':'meridian:pause'))
  }
  #screen
  attachScreen(root,viewport){
    const screen=this.#screen=fullscreenController(root,{fit:viewport.schedule})
    const button=document.getElementById('screenAction'),status=document.getElementById('screenStatus'),newTab=document.getElementById('screenNewTab')
    newTab.href=location.href
    const update=state=>{
      button.textContent={enter:'Fullscreen',requesting:'Requesting…',exit:'Exit fullscreen',fit:'Fit to window'}[state]
      button.disabled=state==='requesting'
      button.dataset.state=state
      status.textContent=state==='fit'?'Fullscreen unavailable. Fitted to the available window; browser bars may remain.':''
      button.title=status.textContent
      newTab.hidden=state!=='fit'||window.top===window
      document.dispatchEvent(new Event('meridian:screenchange'))
    }
    button.onclick=()=>screen.request()
    screen.subscribe(update)
    return {dispose:()=>{screen.dispose();this.#screen=null;button.onclick=null;button.parentElement.hidden=true}}
  }
  get screenState(){return this.#screen?.state??(document.fullscreenElement?'exit':'enter')}
  get screenActive(){return this.#screen?.active??Boolean(document.fullscreenElement)}
  fullscreen(){
    if(this.#screen)return this.#screen.request(true)
    // Standalone DOM fixtures do not boot the shell.
    return document.fullscreenElement?document.exitFullscreen():gameRoot().requestFullscreen()
  }
}
export const platform=new Standalone()
