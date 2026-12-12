// Lifecycle boundary for future host SDKs.
export class Standalone {
  ready(){}
  playing(active){}
  fullscreen(){return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}
}
export const platform = new Standalone()