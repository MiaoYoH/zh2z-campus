// Rebuild the local coordinate dataset from an Overpass JSON export (WGS84).
import {readFileSync,writeFileSync} from 'node:fs'
const { elements } = JSON.parse(readFileSync(process.argv[2] || 'campus.osm'))
const ways = new Map(elements.map(w=>[w.id,w]))
function points(id) {
  const p = ways.get(id).geometry.map(({lon,lat})=>[
    +((lon-113.569475)*103050).toFixed(1), +((22.27202-lat)*110780).toFixed(1)
  ])
  if(String(p[0]) === String(p.at(-1))) p.pop()
  return p
}
const buildings = [
  [1209543735,5,'arc'],[1209742918,4,'pond'],[1209543719,3,'hall'],
  [1209543717,3,'stadium'],[165903083,3,'gym'],[1209543718,3],
  [1209543720,5,'library'],[1209543721,3],[1209543722,5],[1209543723,5],
  [1209543724,5],[1209543725,5],[1209543726,5,'bridge'],[1209543727,5],
  [1209543729,6],[1209543730,7],[1209543731,7],[1209543732,7],[1209543733,6],
  [1209543736,4,'bridge'],[1215058093,3],[1215058094,4]
].map(([id,floors,kind='block'])=>({id,name:ways.get(id).tags.name||'',floors,kind,points:points(id)}))
const roads = [512688588,899711853,1209543716,1209543728,1215058055,1215058056,
1215058064,1215058065,1215058066,1215058067,1215058072,1215058073,1215058074,
1215058079,1215058080,1215058081,1215058082,1215058083,1215058084,1215058085,
1215058087,1215058089,1215058092].map(id=>({id,width:ways.get(id).tags.highway==='service'?7:4,points:points(id)}))
const data={source:'© OpenStreetMap contributors, ODbL 1.0',boundary:points(490471948),buildings,roads,
  pond:points(1209742917),plaza:points(1209742915),island:points(1209742916),
  pitch:points(145216603),track:points(165903077),courts:[165903072,512688589,1215058062,165903084,512688590].map(points)}
writeFileSync('src/campus.json',JSON.stringify(data).replaceAll('},{"id"', '},\n{"id"')+'\n')
