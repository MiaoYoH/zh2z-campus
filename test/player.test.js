import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createPlayer} from '../src/player.js'
import {frog} from '../src/frog.js'

test('switching reuses both avatars and retains the shared transform',t=>{
  const old=globalThis.document
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old})
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  const scene=new T.Scene(),player=createPlayer(scene)
  player.root.position.set(9,1,-5)
  player.root.rotation.y=1.7
  for(let i=0;i<30;i++){
    player.select(i%2?'frog':'student')
    player.animate(i/60,1/60,5,true,.5)
    assert.equal(player.root.children.filter(m=>m.visible).length,1)
    assert(player.root.children[i%2].visible)
  }
  assert.equal(player.root.children.length,2)
  assert.deepEqual(player.root.position.toArray(),[9,1,-5])
  assert.equal(player.root.rotation.y,1.7)
  assert.equal(scene.children.length,2)
})

test('frog hops, tucks its feet and settles back on the ground',()=>{
  const player=new T.Group(),model=frog(player),bounds=new T.Box3()
  let vy=0,peak=0
  for(let i=0;i<180;i++){
    if(i===60)vy=5.9
    vy-=16.5/60
    player.position.y=Math.max(0,player.position.y+vy/60)
    if(!player.position.y)vy=0
    const air=player.position.y>.015
    peak=Math.max(peak,player.position.y)
    model.animate(i/60,1/60,i<105?6.8:0,air,0,vy)
    // SkinnedMesh vertex queries need the current frame's bone transforms.
    player.updateMatrixWorld(true)
    bounds.setFromObject(model.root,true)
    assert(bounds.min.y>=player.position.y-.01 && bounds.max.y<player.position.y+1.8)
    if(air)assert(bounds.min.y>.015)
  }
  assert(peak>1 && bounds.min.y<.04)
})

test('frog uses the supplied silhouette, skinned legs and night fill',()=>{
  const model=frog(new T.Scene())
  const skin=model.root.getObjectByName('Silhouette').material
  const day=skin.emissive.clone()
  let legs=0
  model.root.traverse(o=>{if(o.isSkinnedMesh)legs++})
  assert.equal(legs,2)
  model.light(true)
  assert(skin.emissive.r>day.r)
  model.light(false)
  assert(skin.emissive.equals(day))
})
