import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const read = p => readFile(p,'utf8')
const [{outputFiles},html,css,license] = await Promise.all([
  build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020'}),
  read('src/template.html'),read('src/ui.css'),read('node_modules/three/LICENSE')
])
const js = outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
await writeFile('index.html',html.replace('/* styles */',()=>css).replace('/* game */',()=>js)+'\n<!-- Three.js\n'+license+'-->\n')
