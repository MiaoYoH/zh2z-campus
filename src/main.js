import * as T from 'three'
import {places,createWorld} from './layout.js'
import {kit} from './draw.js'
import {architecture} from './buildings.js'
import {garden} from './garden.js'
import {ground} from './ground.js'
import {student} from './student.js'
import {atlas} from './atlas.js'
import {lighting} from './sky.js'

const el=id=>document.getElementById(id), canvas=el('view')
function start(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.044,970)
  const world=createWorld(),draw=kit(scene),light=lighting(scene,renderer)
  ground(draw,world);architecture(draw,world);garden(draw,world,scene);draw.finish()
  const player=student(scene),pos=player.root.position
  const chart=atlas(visit),keys=new Set()
  const coarse=matchMedia('(pointer:coarse)').matches
  let yaw,pitch,zoom,vy,velocityX,velocityZ,dist,drag=null,stick=null,joyX=0,joyY=0
  let time=0,lastT=performance.now(),lastMap=-1,lastMoved=-10
  const clamp=T.MathUtils.clamp
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,coarse?1.3:1.7,Math.sqrt(2450000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?70:61;camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize',resize)
  function clear(){
    keys.clear();drag=null;stick=null;joyX=joyY=0;velocityX=velocityZ=0
    el('pad').firstElementChild.style.transform=''
  }
  function visit(i){
    clear()
    const [,x,z,a]=places[i]
    pos.set(x,0,z)
    yaw=a*Math.PI/180;pitch=.025;zoom=4.95;dist=zoom;vy=0
    player.root.rotation.y=Math.PI-yaw
    chart.update(x,z,yaw)
  }
  visit(0)
  const jump=()=>{if(pos.y===0&&!chart.dialog.open)vy=5.9}
  function showMap(){clear();chart.toggle(pos.x,pos.z,yaw)}
  function changeIcon(id,icon,desc){
    const b=el(id);b.querySelector('use').setAttribute('href','#'+icon);b.title=desc;b.setAttribute('aria-label',desc)
  }
  function dayNight(){
    const dark=light.toggle()
    draw.windows.emissive.set(dark?0xffbc64:0x000000)
    draw.windows.emissiveIntensity=dark?.64:0
    changeIcon('light',dark?'sun':'moon',dark?'切换日景 (N)':'切换夜景 (N)')
  }
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{el('expand').hidden=true;el('expand').style.display='none'}
  }
  if(!document.fullscreenEnabled)el('expand').style.display='none'
  document.addEventListener('fullscreenchange',()=>{
    const f=!!document.fullscreenElement
    changeIcon('expand',f?'exit':'full',f?'退出全屏 (F)':'全屏 (F)')
  })
  el('expand').onclick=fullscreen;el('light').onclick=dayNight;el('mini').onclick=showMap
  addEventListener('keydown',e=>{
    const key=e.code
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(key==='KeyM'&&!e.repeat){showMap();return}
    if(chart.dialog.open)return
    if(key==='Space' || key.startsWith('Arrow'))e.preventDefault()
    if(e.repeat)return
    if(key==='KeyN')dayNight()
    if(key==='KeyF')fullscreen()
    if(key==='KeyR')visit(0)
    if(key==='Space')jump()
    keys.add(key)
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',clear)
  document.addEventListener('visibilitychange',()=>{clear();lastT=performance.now()})
  canvas.onpointerdown=e=>{
    if(drag)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const sensitivity = e.pointerType === 'touch' ? .007 : .0047
    const turn = e.pointerType === 'mouse' ? sensitivity : -sensitivity
    yaw += (e.clientX-drag.x)*turn
    pitch = clamp(pitch+(e.clientY-drag.y)*turn,-.15,1.2)
    drag.x=e.clientX;drag.y=e.clientY
  }
  canvas.onlostpointercapture=()=>drag=null
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.004,2.45,10)}
  const pad=el('pad')
  pad.onpointerdown=e=>{
    if(stick!==null)return
    stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e)
  }
  pad.onpointermove=e=>{
    if(e.pointerId!==stick)return
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    const size=Math.max(42,Math.hypot(x,y))
    joyX=x/size;joyY=-y/size
    pad.firstElementChild.style.transform='translate('+joyX*36+'px,'+(-joyY*36)+'px)'
  }
  pad.onlostpointercapture=()=>{stick=null;joyX=joyY=0;pad.firstElementChild.style.transform=''}
  el('jump').onpointerdown=jump
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  function update(dt){
    yaw+=(down('KeyE','KeyL')-down('KeyQ','KeyJ'))*dt*2.1
    const sx=Math.sin(yaw),cz=Math.cos(yaw)
    const right=joyX+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
    const forward=joyY+down('KeyW','ArrowUp')-down('KeyS','ArrowDown')
    const speed=(down('ShiftLeft','ShiftRight')||Math.hypot(joyX,joyY)>.83)?6.8:3.25
    const scale=speed/Math.max(1,Math.hypot(right,forward))
    const damp=1-Math.exp(-dt*17)
    velocityX+=((forward*sx+right*cz)*scale-velocityX)*damp
    velocityZ+=((right*sx-forward*cz)*scale-velocityZ)*damp
    const x=pos.x,z=pos.z
    world.move(pos,velocityX*dt,velocityZ*dt)
    vy-=16.5*dt;pos.y=Math.max(0,pos.y+vy*dt)
    if(pos.y===0)vy=0
    const s=Math.hypot(pos.x-x,pos.z-z)/Math.max(.001,dt)
    if(Math.hypot(velocityX,velocityZ)>.135){
      const diff=Math.atan2(velocityX,velocityZ)-player.root.rotation.y
      player.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*damp
      lastMoved=time
    }
    document.body.classList.toggle('moving',time-lastMoved<1.25)
    player.animate(time,dt,s,pos.y>.015)
    const target=1.68+pos.y*.66
    const dx=-sx*Math.cos(pitch),dz=cz*Math.cos(pitch),dy=Math.sin(pitch)
    let limit=zoom
    for(let r=.14;r<=zoom;r+=.12){
      const y=target+dy*r
      if(y<.22||world.blocked(pos.x+dx*r,pos.z+dz*r,.21,y,true)){
        limit=Math.max(.14,r-.15);break
      }
    }
    dist=Math.min(limit,dist+(limit-dist)*(1-Math.exp(-dt*11)))
    player.root.visible=dist>.79
    camera.position.set(pos.x+dx*dist,target+dy*dist,pos.z+dz*dist)
    camera.lookAt(pos.x,target,pos.z)
    light.update(camera,pos,time)
    if(time-lastMap>.045){chart.update(pos.x,pos.z,yaw);lastMap=time}
  }
  function frame(now){
    const dt=clamp((now-lastT)/1000,.001,.085)
    lastT=now
    if(!chart.dialog.open&&!document.hidden){
      time+=dt;update(dt);renderer.render(scene,camera)
    }
    requestAnimationFrame(frame)
  }
  frame(performance.now())
  el('status').hidden=true
}
try{start()}catch(error){
  el('status').textContent='校园未能载入。请使用开启硬件加速并支持 WebGL 2 的浏览器。'
  console.error(error)
}
