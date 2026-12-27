import {test} from 'node:test'
import assert from 'node:assert/strict'
import {map,places,inside,locationName,createWorld,square,northGate,gateAngle,trackCenter} from '../src/layout.js'
import {architecture} from '../src/buildings.js'
import {garden} from '../src/garden.js'
import {ground} from '../src/ground.js'
import {courtPoint,courtOutlines,fenceLine} from '../src/courts.js'
import {approachPoint,hillPitch,libraryLevel,climb,roadEdge,buildingLevel,seniorBuilding,parkingLevel,gradeOne,gradeTwo} from '../src/hill.js'

// Register all real collision objects, without needing a WebGL context in Node.
const world=createWorld()
const labels=[]
const renderStub=new Proxy({label:(...args)=>labels.push(args)},{get:(obj,key)=>obj[key]??(()=>{})})
ground(renderStub,world,null)
architecture(renderStub,world)
garden(renderStub,world,renderStub)
const point=([,x,z])=>({x,y:0,z})
test('auditorium courts share one enclosure with a clear two-way gate',()=>{
  for(const [x,z] of courtOutlines.flat()){
    assert(inside(x,z,fenceLine))
    assert(!map.buildings.some(b=>inside(x,z,b.points)))
    assert.equal(locationName(x,z),'篮球场')
  }
  for(const v of [2.4,3.4,4.4]){
    const [x,z]=courtPoint(35.1,v),[u,w]=courtPoint(20,v)
    const p={x,z,y:0}
    world.move(p,u-x,w-z)
    assert(Math.hypot(p.x-u,p.z-w)<1e-6)
    world.move(p,x-u,z-w)
    assert(Math.hypot(p.x-x,p.z-z)<1e-6)
  }
  for(let i=1;i<fenceLine.length;i++){
    const [x,z]=fenceLine[i-1],[u,v]=fenceLine[i]
    const len=Math.hypot(u-x,v-z),nx=(v-z)/len,nz=(x-u)/len
    const p={x:(x+u)/2-nx,z:(z+v)/2-nz,y:0}
    assert(inside(p.x,p.z,fenceLine))
    world.move(p,nx*4,nz*4)
    assert(inside(p.x,p.z,fenceLine))
  }
})
test('the full winding route climbs at 8 degrees until the senior building',()=>{
  const angle=8*Math.PI/180
  let distance=0
  for(let i=1;i<climb.length;i++){
    const [a,b]=climb[i-1],[u,v]=climb[i],length=Math.hypot(u-a,v-b)
    for(let j=0;j<=40;j++){
      const t=j/40,x=a+(u-a)*t,z=b+(v-b)*t
      assert(!world.blocked(x,z,.34))
      assert(Math.abs(world.groundHeight(x,z)-(distance+t*length)*Math.tan(angle))<1e-6)
    }
    distance+=length
    for(const side of [-3,3])assert(Math.abs(world.groundHeight(...roadEdge(i,side))-distance*Math.tan(angle))<1e-6)
  }
  assert(distance>58 && distance<60)
  assert(Math.abs(libraryLevel-8.27)<.02)
  const [x,z]=approachPoint(17),[u,v]=approachPoint(18)
  assert(Math.abs(hillPitch(x,z,u-x,z-v)+angle)<1e-6)
  assert(Math.abs(hillPitch(x,z,x-u,v-z)-angle)<1e-6)
  for(const p of [[39,77],[40,78],[49.1,68.8],[71.3,71.9]])assert.equal(world.groundHeight(...p),libraryLevel)
  const path=[[6.7,11],...map.roads[3].points.slice(0,7),[39,77]]
  for(const route of [path,path.slice().reverse()]){
    const pos={x:route[0][0],z:route[0][1],y:0}
    for(const [a,b] of route.slice(1)){
      world.move(pos,a-pos.x,b-pos.z)
      assert(Math.hypot(pos.x-a,pos.z-b)<1e-6)
    }
  }
})
test('the senior parking floor is three metres below the library with a continuous ramp',()=>{
  assert.equal(parkingLevel,libraryLevel-3)
  assert(world.blocked(...seniorBuilding.points[0],.21,parkingLevel+4,true))
  for(const p of seniorBuilding.points)assert.equal(world.groundHeight(...p),parkingLevel)
  let last=libraryLevel
  for(let i=0;i<=180;i++){
    const x=71.3-1.8*i/180,z=71.9-15.9*i/180,h=world.groundHeight(x,z)
    assert(!world.blocked(x,z,.34))
    assert(h<=last+1e-6&&last-h<.03)
    last=h
  }
  assert.equal(last,parkingLevel)
  assert.equal(locationName(46,48),'高三楼')
  const [,x,z]=places.find(([name])=>name==='图书馆')
  assert.equal(world.groundHeight(x,z),libraryLevel)
  for(const b of map.buildings.filter(b=>['图书馆','教师饭堂','学生饭堂'].includes(b.name))){
    assert.equal(buildingLevel(b),libraryLevel)
    for(const p of b.points)assert.equal(world.groundHeight(...p),libraryLevel)
  }
  assert(labels.some(([name,,y])=>name==='高三楼'&&y>parkingLevel+3))
})
test('grades one and two have open ground floors on a common level',()=>{
  for(const b of [gradeOne,...gradeTwo]){
    for(const p of b.points)assert.equal(world.groundHeight(...p),buildingLevel(gradeOne))
    assert(world.blocked(...b.points[0],.21,buildingLevel(b)+4,true))
  }
  for(const [x,start,end] of [[79,-27,23],[136,10,27]]){
    const pos={x,z:start,y:parkingLevel}
    world.move(pos,0,end-start)
    assert(Math.abs(pos.z-end)<1e-6)
    for(let z=start;z<=end;z+=.25)assert.equal(world.groundHeight(x,z),parkingLevel)
  }
})
test('the girls dormitory stands on a level pad after a five degree climb',()=>{
  const [[x,z],[u,v]]=map.roads[14].points
  const length=Math.hypot(u-x,v-z),rise=length*Math.tan(5*Math.PI/180)
  for(let i=0;i<=50;i++)for(const side of [-3,0,3]){
    const a=x+(u-x)*i/50+side*(v-z)/length
    const b=z+(v-z)*i/50-side*(u-x)/length
    assert(Math.abs(world.groundHeight(a,b)-libraryLevel-rise*i/50)<1e-6)
    assert(!world.blocked(a,b,.34))
  }
  const dorm=map.buildings.find(b=>b.name==='女生宿舍')
  for(const p of dorm.points)assert.equal(world.groundHeight(...p),libraryLevel+rise)
})
test('the grade two and three courtyard stays level until the turn downhill',()=>{
  // Sample the entire gap, including both verges and the open entrances.
  for(let x=50;x<=157;x+=.5){
    for(let z=18+(x-50)*.15;z<=43+(x-50)*.133;z+=.5){
      assert.equal(world.groundHeight(x,z),parkingLevel,`slope at ${x},${z}`)
    }
  }
  assert.equal(locationName(74,24),'高二楼')
  assert(labels.some(([name])=>name==='高二楼'))
  for(const road of map.roads.slice(10,13)){
    const [[x,z],[u,v]]=road.points
    for(let j=0;j<=120;j++)for(const offset of [-2,0,2]){
      const a=x+(u-x)*j/120,b=z+(v-z)*j/120+offset
      assert.equal(world.groundHeight(a,b),parkingLevel)
      assert(!world.blocked(a,b,.34))
    }
  }
  const [end,start]=map.roads[6].points.slice(2,4)
  let last=parkingLevel
  for(let i=0;i<=360;i++){
    const [x,z]=start.map((a,j)=>a+(end[j]-a)*i/360)
    const h=world.groundHeight(x,z)
    assert(!world.blocked(x,z,.34))
    assert(h<=last+1e-6&&last-h<.05)
    last=h
  }
  assert(last<2)
})
test('senior building parking has a clear aisle and accessible courtyard entrance',()=>{
  const pos={x:46,z:44.6,y:parkingLevel}
  world.move(pos,114,15.2)
  assert(Math.abs(pos.x-160)<1e-6&&Math.abs(pos.z-59.8)<1e-6)
  const entrance={x:71,z:33,y:parkingLevel}
  world.move(entrance,0,15)
  assert(Math.abs(entrance.z-48)<1e-6)
  const car={x:59.3,z:46,y:parkingLevel}
  world.move(car,0,7)
  assert(car.z>49&&car.z<50)
})
test('both faces of each track sign point to the centre of the field',()=>{
  const signs=labels.filter(([text])=>text.includes('田 径 场'))
  assert.equal(signs.length,4)
  assert(inside(trackCenter.x,trackCenter.z,map.pitch))
  for(const [text,x,,z,,,rot] of signs){
    const side=text.includes('→')?1:-1
    const dx=trackCenter.x-x,dz=trackCenter.z-z
    assert(side*(dx*Math.cos(rot)-dz*Math.sin(rot))/Math.hypot(dx,dz)>.99999)
  }
})
test('孔子德广场 has a walkable loop and solid flower bed and plaque',()=>{
  assert.equal(places[0][0],'孔子德广场')
  assert(world.blocked(1.9,-.25))
  const dx=northGate.x-square.x,dz=northGate.z-square.z,len=Math.hypot(dx,dz)
  for(let d=10;d<len;d+=.2){
    assert(!world.blocked(square.x+d*dx/len,square.z+d*dz/len,.35))
  }
  assert(world.blocked(square.x+8.62*dx/len,square.z+8.62*dz/len))
  for(const name of ['孔 子','孔 子 德 广 场']){
    const [,x,,z,,,rot]=labels.find(([text])=>text===name)
    assert(Math.abs((x-square.x)*dz-(z-square.z)*dx)<1e-8)
    assert(Math.sin(rot)*dx+Math.cos(rot)*dz>len-1e-8)
  }
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180
    for(const r of [4.2,6,7.5]){
      assert(!world.blocked(1.9+r*Math.sin(a),-.25+r*Math.cos(a),.35))
    }
  }
})
test('both courtyard inscriptions face the arriving player in the right order',()=>{
  const [,x,z,yaw]=places[0],a=yaw*Math.PI/180
  for(const [name,side] of [['让勤奋成为二中人的习惯',-1],['做一个有高度责任感的人',1]]){
    const sign=labels.find(([text])=>text===name)
    const [,u,,v,,,rot]=sign
    assert.equal(sign.at(-1),true)
    assert.equal(Math.sign((u-x)*Math.cos(a)+(v-z)*Math.sin(a)),side)
    assert((x-u)*Math.sin(rot)+(z-v)*Math.cos(rot)>0)
  }
})
test('All destinations are clear and match the name on the HUD',()=>{
  for(const [name,x,z] of places){
    assert.equal(locationName(x,z),name)
    assert(inside(x,z,map.boundary),name)
    assert(!world.blocked(x,z,.35),name)
    assert(!inside(x,z,map.pond))
    assert(!map.buildings.some(b=>inside(x,z,b.points)))
  }
})
test('Every destination is reachable on foot from the plaza',()=>{
  // Traverse one-metre grid edges through the same substepped movement used by the player.
  const key=(x,z)=>x*1000+z
  const queue=[point(places[0])],seen=new Set([key(queue[0].x,queue[0].z)])
  for(let i=0;i<queue.length;i++){
    const {x,z}=queue[i]
    assert(Math.abs(x)<230&&Math.abs(z)<160,'campus boundary leaked')
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const k=key(x+dx,z+dz)
      if(seen.has(k))continue
      const p={x,z,y:0}
      world.move(p,dx,dz)
      if(Math.abs(p.x-x-dx)+Math.abs(p.z-z-dz)>.01)continue
      queue.push({x:x+dx,z:z+dz});seen.add(k)
    }
  }
  for(const [name,x,z] of places)assert(seen.has(key(x,z)),name+' is unreachable')
})
test('the red motto faces the plaza along the upper curve',()=>{
  const letters=labels.filter(([text,,,,,,,color])=>color==='#b21c22')
  assert.equal(letters.map(([text])=>text).join(''),'现代化、开放式、高质量、有特色')
  for(const [,x,y,z,,,angle] of letters){
    assert(y>6&&y<16)
    assert((square.x-x)*Math.sin(angle)+(square.z-z)*Math.cos(angle)>0)
  }
})
test('the covered courts connect the square to the track in both directions',()=>{
  for(const z of [4,5.4,6.2]){
    const p={x:-9,z,y:0}
    world.move(p,-78,0)
    assert(Math.abs(p.x+87)<1e-6)
    world.move(p,78,0)
    assert(Math.abs(p.x+9)<1e-6)
  }
  for(const x of [-33,-58])assert.equal(locationName(x,5.4),'架空篮球场')
  for(const b of map.buildings.filter(b=>['pond','stadium'].includes(b.kind))){
    const [a,d]=b.points.slice(-2)
    assert(world.blocked((a[0]+d[0])/2,(a[1]+d[1])/2,.2,8,true))
  }
})
test('A long move cannot cross the pond outside the bridge or the campus boundary',()=>{
  const p={x:-11,z:0,y:0}
  world.move(p,-38,0)
  assert(p.x> -16.2)
  const field={x:-90,z:5,y:0}
  world.move(field,-130,0)
  assert(inside(field.x,field.z,map.boundary))
})
test('The arcade is walkable, the solid floor above it blocks the camera',()=>{
  const p={x:31,y:0,z:-3}
  world.move(p,18,0)
  assert(p.x>48)
  assert(world.blocked(37.9,-3,.25,6,true))
})
test('two flights of ten steps meet at a landing and lead to a flat arcade',()=>{
  const pos={x:25,y:0,z:-3},heights=[0],edges=[]
  for(let i=0;i<220;i++){
    world.move(pos,.1,0)
    pos.y=world.groundHeight(pos.x,pos.z)
    if(pos.y!==heights.at(-1)){
      heights.push(pos.y)
      edges.push(pos.x)
    }
  }
  assert.deepEqual(heights,Array.from({length:21},(_,i)=>i*.175))
  assert(Math.abs(edges[10]-edges[9]-2.2)<.11)
  assert.equal(pos.y,3.5)
  assert(!world.blocked(37.9,-3,.25,pos.y+2.2,true))
  assert(pos.x>46.9)
  for(let i=0;i<60;i++){
    const prev=pos.y
    world.move(pos,.1,0)
    pos.y=world.groundHeight(pos.x,pos.z)
    assert(Math.abs(pos.y-prev)<.068)
  }
  assert.equal(pos.y,0)
})
test('only the left stone pier carries the vertical gold school name',()=>{
  const signs=labels.filter(([text])=>text.replaceAll(' ','').includes('珠海市第二中学'))
  assert.equal(signs.length,1)
  const [,x,y,z,w,h,rot,color,,,,vertical,raised]=signs[0]
  const u=(x-northGate.x)*Math.cos(gateAngle)-(z-northGate.z)*Math.sin(gateAngle)
  assert(u>7 && u<9 && y+h/2<7 && y-h/2>1.5)
  assert(vertical && raised && h>w)
  assert.equal(color,'#f6cf65')
  assert.equal(rot,gateAngle+Math.PI)
  assert(!labels.some(([text])=>text.length===1&&'珠海市第二中学'.includes(text)))
})
test('north gate signature starts beside 二 and English lines sit below the badge',()=>{
  function inscription(text){
    const [,x,y,z,w,h,,,,,,vertical,raised]=labels.find(l=>l[0]===text)
    assert(raised)
    const u=(x-northGate.x)*Math.cos(gateAngle)-(z-northGate.z)*Math.sin(gateAngle)
    return {u,y,w,h,vertical}
  }
  const main=inscription('珠海市第二中学'),signature=inscription('李青鲜')
  assert(signature.vertical && signature.u-signature.w/2>main.u+main.w/2)
  assert(Math.abs(signature.y+signature.h/3-(main.y-main.h/7))<1e-9)
  const first=inscription('ZHUHAI NO.2'),second=inscription('MIDDLE SCHOOL')
  assert(!first.vertical && !second.vertical)
  assert(Math.abs(first.u-6.48)<1e-9 && Math.abs(second.u-first.u)<1e-9)
  assert(first.y+first.h/2<5.99-.51 && second.y+second.h/2<first.y-first.h/2)
})
test('north gate arrival camera is clear and walking straight crosses the covered lane',()=>{
  const [,x,z,angle]=places[1],yaw=angle*Math.PI/180
  const dx=Math.sin(yaw),dz=-Math.cos(yaw)
  for(let d=0;d<=5.35;d+=.05){
    assert(!world.blocked(x-d*dx,z-d*dz,.21,1.68-d*.075,true))
  }
  const p={x,z,y:0}
  world.move(p,11*dx,11*dz)
  assert(Math.hypot(p.x-x-11*dx,p.z-z-11*dz)<.001)
})
test('A full loop of the innermost running lane is clear',()=>{
  for(const s of [-1,1]){
    for(let n=0;n<=180;n++){
      let a=n*Math.PI/180
      assert(!world.blocked(-121.3+s*36.9*Math.cos(a),11.6+s*(43.2+36.9*Math.sin(a)),.34))
      assert(!world.blocked(-121.3+s*36.9,11.6-43.2+86.4*n/180,.34))
    }
  }
})
