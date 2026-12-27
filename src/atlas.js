import {map,places,locationName,northGate,gateAngle,trackCenter,fieldBridge} from './layout.js'
import {courtOutlines,courtPath,fenceLine} from './courts.js'
export function atlas(onVisit){
  const dialog=document.getElementById('atlas')
  const title=document.getElementById('location')
  const mini=document.getElementById('radar'),plan=document.getElementById('plan')
  const base=document.createElement('canvas')
  base.width=1680;base.height=1176
  const p=base.getContext('2d')
  p.scale(4,4);p.translate(185,130)
  p.fillStyle='#9abe90';p.fillRect(-185,-130,420,294)
  p.lineJoin=p.lineCap='round'
  const path=(points,fill,line,width=1,close=true)=>{
    p.beginPath()
    points.forEach(([x,z])=>p.lineTo(x,z))
    if(close)p.closePath()
    if(fill){p.fillStyle=fill;p.fill()}
    if(line){p.strokeStyle=line;p.lineWidth=width;p.stroke()}
  }
  path(map.boundary,'#cce5ae','#eff4ce',1.7)
  path(map.plaza,'#fff6dc')
  for(const r of map.roads)path(r.points,null,'#fffcec',r.width,r.id===1209543716)
  path([[-12,-30],[-39,-23],[-74,-30]],null,'#fffcec',5,false)
  path([[18,14],[45,30]],null,'#fffcec',7,false)
  path(map.island,'#f6ead3','#67727b',2.8)
  p.beginPath();p.arc(1.9,-.25,3.25,0,2*Math.PI);p.fillStyle='#9ca943';p.fill()
  path(map.pond,'#54b9ce')
  path(map.track,'#e48f6f','#ffebc4',1.5)
  path(map.pitch,'#7cc587','#fffcdf')
  for(const [i,court] of map.courts.entries())path(courtOutlines[i]??court,'#6bb5a2','#ecfaf2',.64)
  path(courtPath,null,'#fffcec',3.24,false)
  path(fenceLine,null,'#166552',.85,false)
  for(const b of map.buildings){
    p.save();p.translate(1,1.7);path(b.points,'#90aa91');p.restore()
    path(b.points,b.kind==='bridge'?'#ecc393':'#f6cc98','#fff7e2',1.2)
  }
  path([[-76,fieldBridge.z],[-10,fieldBridge.z]],null,'#fffcec',fieldBridge.width,false)
  p.beginPath();p.arc(26,15.8,4.2,0,2*Math.PI)
  p.fillStyle='#e4edf5';p.fill();p.strokeStyle='#64829c';p.lineWidth=.75;p.stroke()
  p.save()
  p.translate(northGate.x,northGate.z);p.rotate(-gateAngle)
  p.fillStyle='#ced3d1';p.fillRect(3.8,1.9,6.4,4.4)
  p.fillStyle='#80afae';p.fillRect(.81,.2,2.88,6.3)
  p.restore()
  const buttons=places.map((place,i)=>{
    const el=document.createElement('button')
    el.innerHTML='<svg><use href="#pin"/></svg>'+place[0]
    el.onclick=()=>{dialog.close();onVisit(i)}
    document.getElementById('places').append(el)
    return el
  })
  function paint(canvas,x,z,heading,full){
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,scale=full?3:2.85
    const ox=full?185*scale:w/2-x*scale,oy=full?130*scale:h/2-z*scale
    c.fillStyle='#9abe90';c.fillRect(0,0,w,h)
    c.drawImage(base,ox-185*scale,oy-130*scale,420*scale,294*scale)
    if(full){
      c.textAlign='center';c.lineJoin='round'
      c.font='bold 25px Microsoft YaHei, sans-serif';c.lineWidth=7
      c.strokeStyle='#fffdf4';c.fillStyle='#184c4e'
      for(const [s,a,b] of [['田径场',trackCenter.x,trackCenter.z],['礼堂',6,-57],['北校门',-51,-110],['篮球场',-62,-54],['体育馆',-58,15],[places[0][0],10,2],['天文台',27,17],['鱼塘',-20,1],['图书馆',47,85],['学生饭堂',52,131],['高一楼',82,-20],['高二楼',93,19],['高三楼',93,53],['宿舍区',122,105],['N ↑',211,-108]]){
        c.textBaseline=s==='田径场'?'middle':'alphabetic'
        c.strokeText(s,ox+a*scale,oy+b*scale);c.fillText(s,ox+a*scale,oy+b*scale)
      }
    }
    c.save();c.translate(ox+x*scale,oy+z*scale);c.rotate(heading)
    c.fillStyle='#086c863c'
    c.beginPath();c.moveTo(0,0);c.arc(0,0,full?54:82,-2.23,-.91);c.fill()
    c.shadowBlur=9;c.shadowColor='#14384e88';c.fillStyle='#067a90';c.strokeStyle='white';c.lineWidth=5;c.lineJoin='round'
    c.beginPath();c.moveTo(0,-27);c.lineTo(19,21);c.lineTo(0,12);c.lineTo(-19,21);c.closePath();c.fill();c.stroke();c.restore()
  }
  let last=''
  function update(x,z,heading){
    const name=locationName(x,z)
    if(name!==last){last=name;title.textContent=name}
    paint(mini,x,z,heading,false)
  }
  function toggle(x,z,heading){
    if(dialog.open){dialog.close();return}
    buttons.forEach((el,i)=>el.classList.toggle('active',places[i][0]===locationName(x,z)))
    paint(plan,x,z,heading,true)
    dialog.showModal()
  }
  dialog.onclick=e=>{if(e.target===dialog){
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }}
  document.getElementById('dismiss').onclick=()=>dialog.close()
  return {update,toggle,dialog}
}
