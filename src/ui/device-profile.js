// Detect actual primary input capability, not a spoofable device/user-agent name.
// A narrow laptop window stays desktop; a phone/tablet with touch as its
// primary input gets mobile graphics, orientation and controls.
export const touchQuery='(pointer: coarse)'
export const landscapeQuery=touchQuery+' and (orientation: landscape)'
export const portraitQuery=touchQuery+' and (orientation: portrait)'
export function touchFirst(){return globalThis.matchMedia?.(touchQuery).matches??false}
