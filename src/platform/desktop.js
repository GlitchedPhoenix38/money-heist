// The production target is a desktop PC with keyboard/mouse, not a phone or tablet.
// Touch-enabled laptops with a fine pointer remain welcome; viewport size is not a device gate.
export function desktopSupported(nav=globalThis.navigator,match=globalThis.matchMedia?.bind(globalThis)){
 const agent=nav?.userAgent??''
 if(nav?.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Windows Phone/i.test(agent))return false
 if(/Macintosh/i.test(agent)&&nav?.maxTouchPoints>1)return false // iPad desktop UA
 return !match||!match('(pointer: coarse)').matches||match('(any-pointer: fine)').matches
}
