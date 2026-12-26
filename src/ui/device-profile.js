// Detect actual primary input capability, not a spoofable device/user-agent name.
// A narrow laptop window stays desktop; a phone/tablet with touch as its
// primary input gets mobile graphics, orientation and controls.
export const touchQuery='(pointer: coarse)'
export const landscapeQuery=touchQuery+' and (orientation: landscape)'
export const portraitQuery=touchQuery+' and (orientation: portrait)'
export function touchFirst(){return globalThis.matchMedia?.(touchQuery).matches??false}

// The persistent input preference is independent of the device/orientation
// gate. On a touch-first device Auto never removes touch-only exits just
// because a mouse is connected. Fine-primary hybrids can follow real input;
// until the first pointer event, use the available touch capabilities.
export function resolveTouchProfile(profile,{primaryCoarse=false,anyCoarse=false,maxTouchPoints=0,lastPointerType=''}={}){
 if(profile===1)return true
 if(profile===2)return false
 if(primaryCoarse)return true
 if(lastPointerType==='touch')return true
 if(lastPointerType==='mouse'||lastPointerType==='pen')return false
 return Boolean(anyCoarse||Number.isFinite(maxTouchPoints)&&maxTouchPoints>0)
}
