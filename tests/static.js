import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
export const server=createServer(async(req,res)=>{
 try{
  if(req.url==='/'){
    res.setHeader('Content-Type','text/html')
    res.end('<link rel="icon" href="data:,"><style>*{margin:0;border:0}</style><iframe width="1280" height="720" allowfullscreen src="./games/meridian/?benchmark"></iframe>');return
  }
  const file=req.url.split('?')[0].replace(/^\/games\/meridian\//,'')||'index.html'
  if(!/^[a-zA-Z0-9._/-]+$/.test(file)||file.includes('..'))throw Error()
  const data=await readFile('dist/'+file)
  res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',glb:'model/gltf-binary'})[file.split('.').pop()]||'application/octet-stream')
  res.end(data)
 }catch{console.log("missing",req.url);res.writeHead(404);res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
