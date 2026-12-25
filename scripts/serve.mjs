import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import './build.mjs'
const port = Number(process.env.PORT || 18786)
createServer(async (req,res)=>{
  const path=req.url.split('?')[0]
  if(!['/','/index.html','/campus.json'].includes(path)){res.writeHead(404);res.end();return}
  const json=path.endsWith('.json')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type',(json?'application/json':'text/html')+'; charset=utf-8')
  res.end(await readFile(json?'src/campus.json':'index.html'))
}).listen(port,'127.0.0.1',()=>console.log('珠海二中 · http://127.0.0.1:'+port))
