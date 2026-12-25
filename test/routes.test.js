import {test} from 'node:test'
import assert from 'node:assert/strict'
import {map,places,inside,locationName,createWorld} from '../src/layout.js'
import {architecture} from '../src/buildings.js'
import {garden} from '../src/garden.js'
import {ground} from '../src/ground.js'

// Register all real collision objects, without needing a WebGL context in Node.
const world=createWorld()
const renderStub=new Proxy({},{get:()=>()=>{}})
ground(renderStub,world,null)
architecture(renderStub,world)
garden(renderStub,world,renderStub)
const point=([,x,z])=>({x,y:0,z})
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
test('A long move cannot cross the pond, gym or boundary',()=>{
  const p={x:-11,z:0,y:0}
  world.move(p,-38,0)
  assert(p.x> -16.2)
  const field={x:-90,z:5,y:0}
  world.move(field,50,0)
  assert(field.x< -71)
  world.move(field,-130,0)
  assert(inside(field.x,field.z,map.boundary))
})
test('The arcade is walkable, the solid floor above it blocks the camera',()=>{
  const p={x:31,y:0,z:-3}
  world.move(p,18,0)
  assert(p.x>48)
  assert(world.blocked(37.9,-3,.25,5,true))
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
