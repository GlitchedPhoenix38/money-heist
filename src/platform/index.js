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
  fullscreen(){
    return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  }
}
export const platform=new Standalone()
