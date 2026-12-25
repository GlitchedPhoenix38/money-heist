// Real instanced mesh ornament, not image planes. Large architectural forms
// remain visible at all qualities; small trim batches opt out on Low.
// Everything is applied flush to existing surfaces or overhead. No collision
// geometry, authored routes, interactive props or save locations are changed.
export function architectureDetails(b){
 const {zone,m,box,put,round,cyl}=b
 const stone=m.limestone,bronze=m.detailBronze,ink=m.detailInk
 zone('city')
 // A restrained compass inlay in the actual stone square, below the player.
 // Separate metal/stone segments are physical meshes, not a ground image.
 const cx=0,cz=9.25
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12,x=cx+Math.sin(a)*2.72,z=cz+Math.cos(a)*2.72
   box(bronze,x,.011,z,.045,.014,.69,a)
   if(i%3===0)box(ink,cx+Math.sin(a)*1.9,.013,cz+Math.cos(a)*1.9,.13,.016,1.1,a)
 }
 // Contrasting genuine bevelled limestone along the plaza's flanking edges.
 for(const s of [-1,1])for(let z=5;z<=13;z+=2){
   box(stone,s*3.55,.007,z,.63,.018,1.92)
   box(bronze,s*3.57,.019,z,.035,.012,1.76)
 }
 zone('tower')
 // Inlaid limestone blocks and bronze cap trim on the existing façade piers.
 // All details are above the door path or mounted on existing solid columns.
 for(const s of [-1,1])for(const x of [4.4,10,15.65]){
   const px=s*x
   put(round,stone,px,6.51,1.18,1.08,.5,.15)
   put(round,stone,px,.51,1.15,1.09,.76,.16)
   box(m.bronze,px,6.82,1.24,1.17,.09,.18)
   box(bronze,px,1.02,1.25,1.06,.045,.1)
   for(let i=0;i<3;i++){
     box(bronze,px+(i-1)*.28,6.51,1.28,.035,.36,.05,0,0,(i-1)*.24)
     put(cyl,ink,px+(i-1)*.3,.5,1.26,.17,.06,.17,0,Math.PI/2)
   }
 }
 // Layered decorative cornice over the actual glass-door canopy.
 for(let i=0;i<3;i++)put(round,stone,0,6.87+i*.12,3.02-i*.12,12.1-i*.13,.15,.28)
 for(let i=-5;i<=5;i++){
   const x=i*.96
   box(ink,x,6.77,3.16,.65,.21,.065)
   for(const s of [-1,1])box(bronze,x+s*.18,6.77,3.207,.055,.29,.044,0,0,s*.56)
 }
 zone('lobby')
 // Deep geometric coffer reliefs and original inset fan emblems in the atrium.
 for(const s of [-1,1])for(const z of [-4,-11,-18,-25]){
   const x=s*15.8
   put(round,stone,x,5.52,z,.16,.84,2.1)
   box(ink,x-s*.115,5.52,z,.06,.58,1.88)
   for(let i=-3;i<=3;i++){
     const a=i*.22
     box(bronze,x-s*.17,5.49+.16*Math.cos(a),z+i*.21,.045,.35,.062,0,a,0)
   }
 }
 for(const z of [-4,-12,-20,-28]){
   // Coffers sit above standing/camera clearance.
   box(stone,0,6.83,z,5.9,.12,.37)
   box(m.bronze,0,6.75,z,5.8,.035,.26)
   for(const s of [-1,1])box(ink,s*2.0,6.72,z,.9,.055,.18)
 }
 zone('gallery')
 // The original cases keep their colliders and gap widths. Mount ornament on
 // the lower faces only, outside the walking corridor and above the floor.
 for(const s of [-1,1])for(const z of [-30,-35,-40]){
   const x=s*5
   put(round,stone,x,-4.035,z+1.107,2.95,.44,.055)
   for(let i=-3;i<=3;i++)box(bronze,x+i*.33,-4.038,z+1.14,.035,.32,.03,0,0,i*.09)
   box(ink,x,-4.24,z+1.145,2.73,.043,.035)
 }
 // Hand-shaped geometric ornament above the final chamber wall sculpture.
 for(let i=0;i<7;i++){
   const z=-41.8+i*1.35
   put(round,stone,-35.72,-1.04,z,.16,.52,.9)
   box(bronze,-35.61,-1.04,z,.045,.37,.052,0,0,.4)
 }
}
