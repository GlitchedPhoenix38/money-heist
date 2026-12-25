// Geometry/material instancing otherwise has one bounding sphere covering the whole district.
// Split only populous, geographically broad batches so off-camera cells can be culled.
export function spatialBatches(matrices,cellSize=24,minCount=96){
 if(matrices.length<minCount)return [matrices]
 const cells=new Map()
 for(const matrix of matrices){
   const e=matrix.elements,key=Math.floor(e[12]/cellSize)+'/'+Math.floor(e[14]/cellSize)
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(matrix)
 }
 // Small isolated cells are still drawn as one batch, not many tiny draw calls.
 if(cells.size<3)return [matrices]
 const result=[],sparse=[]
 for(const cell of cells.values())if(cell.length>=16)result.push(cell);else sparse.push(...cell)
 if(sparse.length)result.push(sparse)
 return result.length>=2?result:[matrices]
}
