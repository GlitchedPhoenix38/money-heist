// A small route flag only; story renderer and physics load on demand.
export const previewRoute='grand-heist-flood-preview'
export function enterFloodPreview(){try{sessionStorage.setItem(previewRoute,'1');location.reload()}catch{}}
export function leaveFloodPreview(){try{sessionStorage.removeItem(previewRoute);location.reload()}catch{}}
export function shouldStartFlood(){
 try{return (Boolean(globalThis.grandHeistDesktop)||import.meta.env.DEV)&&sessionStorage.getItem(previewRoute)==='1'}catch{return false}
}
