import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bindPointer,swipeYaw,swipePitch,turnMotion} from '../src/controls.js'

test('up looks up, down looks down and either limit releases immediately',()=>{
  const viewY=pitch=>-Math.sin(pitch)
  for(const pitch of [.025,.4,1]){
    assert.ok(viewY(swipePitch(pitch,-20,'touch'))>viewY(pitch))
    assert.ok(viewY(swipePitch(pitch,20,'touch'))<viewY(pitch))
  }
  const top=swipePitch(0,-500,'touch'),bottom=swipePitch(0,500,'touch')
  assert.equal(top,-.15)
  assert.equal(bottom,1.2)
  assert.ok(swipePitch(top,1,'touch')>top)
  assert.ok(swipePitch(bottom,-1,'touch')<bottom)
  assert.equal(swipePitch(0,20,'mouse'),20*.0047)
})

test('forward stays forward through instant U-turns and repeated swipes',()=>{
  let yaw=0,x=0,z=-6.8
  for(let i=0;i<10000;i++){
    const angle=i%3===0?Math.PI:i%3===1?-.73:.25
    yaw+=angle
    ;[x,z]=turnMotion(x,z,angle)
    assert.ok(Math.abs(x*Math.sin(yaw)-z*Math.cos(yaw)-6.8)<1e-8)
    assert.ok(Math.abs(x*Math.cos(yaw)+z*Math.sin(yaw))<1e-8)
  }
})

test('touch swipes turn toward the finger at every heading unless inverted',()=>{
  for(const yaw of [0,Math.PI/2,Math.PI,4.9,1000]){
    for(const dx of [-60,60]){
      const next=yaw+swipeYaw(dx,'touch',false)
      const right=Math.sin(next)*Math.cos(yaw)-Math.cos(next)*Math.sin(yaw)
      assert.equal(Math.sign(right),Math.sign(dx))
      assert.equal(swipeYaw(dx,'touch',true),-swipeYaw(dx,'touch',false))
      assert.equal(swipeYaw(dx,'mouse',true),dx*.0047)
    }
  }
})

test('only the controlling finger can move or end a gesture',()=>{
  const pad={setPointerCapture(){}},a={pointerId:1},b={pointerId:2}
  const events=[]
  const reset=bindPointer(pad,e=>events.push(e.pointerId),e=>events.push(e.pointerId),()=>events.push('end'))
  pad.onpointerdown(a)
  pad.onpointerdown(b)
  pad.onpointermove(b)
  pad.onlostpointercapture(b)
  pad.onpointermove(a)
  pad.onpointercancel(a)
  pad.onpointerdown(b)
  pad.onlostpointercapture(a)
  pad.onpointermove(b)
  pad.onpointerup(b)
  pad.onlostpointercapture(b)
  assert.deepEqual(events,[1,1,'end',2,2,'end'])
  pad.onpointerdown(a)
  reset()
  pad.onpointermove(a)
  assert.deepEqual(events.slice(-2),[1,'end'])
})
