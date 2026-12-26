// Geometry/material instancing otherwise has one bounding sphere covering the
// whole district. Dense cells render independently; sparse distant cells are
// coalesced into bounded *local* supercells rather than one district-wide batch.
function bins(matrices,size){
 const cells=new Map()
 for(const matrix of matrices){
   const e=matrix.elements,key=Math.floor(e[12]/size)+'/'+Math.floor(e[14]/size)
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(matrix)
 }
 return cells
}
export function spatialBatches(matrices,cellSize=24,minCount=96,splitSparse=true){
 if(matrices.length<minCount)return [matrices]
 const cells=bins(matrices,cellSize)
 if(cells.size<3)return [matrices]
 const result=[],sparse=[]
 for(const cell of cells.values())if(cell.length>=16)result.push(cell);else sparse.push(...cell)
 if(sparse.length&&!splitSparse)result.push(sparse)
 else if(sparse.length){
   // At most eight additional sparse draw calls. Start with a 2x2 cell
   // neighborhood; expand the grid only if the spread would cost more.
   let size=cellSize*2,local=bins(sparse,size)
   while(local.size>8){size*=2;local=bins(sparse,size)}
   result.push(...local.values())
 }
 return result.length>=2?result:[matrices]
}
// Position-seeded surface variation uses instance colors, not distinct
// material/texture objects or geometry. A stable hash does not consume the
// game's authored random sequence, and surviving instances retain their color.
export function instanceTint(matrix,amount){
 const e=matrix.elements
 let h=Math.imul(Math.round(Math.fround(e[12])*256),73856093)^Math.imul(Math.round(Math.fround(e[13])*256),19349663)^Math.imul(Math.round(Math.fround(e[14])*256),83492791)
 h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b)
 const fraction=((h^(h>>>16))>>>0)/0xffffffff
 return 1-amount*fraction
}
