import {table,lens,screen,felt} from './projection.js'
import {mix,smooth,sat} from './motion.js'
import {center} from './lanes.js'
import {markFor,printMark,revealEnd,reachEnd} from './marks.js'

// Poses use metres from the centre of the felt. A small off-axis lens shift gives the table view its illustrated perspective.
const defaults=[
  {name:'Table',yaw:-.11,pitch:.51,height:1.363,fov:41,shift:0,x:0,y:.038,z:.025},
  {name:'Player seat',yaw:.13,pitch:.42,height:1.34,fov:42,shift:0,x:0,y:.076,z:0},
  {name:'Overhead',yaw:0,pitch:1.49,height:1.77,fov:36,shift:0,x:0,y:0,z:0},
  {name:'Rival seat',yaw:Math.PI,pitch:.446,height:1.43,fov:43,shift:0,x:0,y:.119,z:0},
  {...table,name:'Diagonal'},
  {name:'Room',yaw:2.32,pitch:.38,height:1.94,fov:49,shift:0,x:0,y:-.076,z:0}
]
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const turn=angle=>Math.atan2(Math.sin(angle),Math.cos(angle))
function blend(a,b,k){
  const pose={yaw:a.yaw+turn(b.yaw-a.yaw)*k}
  for(const key of ['pitch','height','fov','shift','x','y','z'])pose[key]=mix(a[key],b[key],k)
  return pose
}

// Move between world-space marks. The same clock drives the lens, the charge and the impact.
const charges=[
  {yaw:.88,pitch:.51,height:.24},
  {yaw:1.46,pitch:.215,height:.204},
  {yaw:-.54,pitch:.71,height:.239},
  {yaw:-1.12,pitch:.34,height:.23}
]
function mark(i,phase,reverse,terrain,phone){
  const shot=phone&&i===3?{yaw:-1.06,pitch:.76,height:.153}:charges[i]
  const push=smooth((phase-.28)/.26),lift=smooth((phase-.58)/.42)
  const heading=reverse?Math.PI:0
  const clearance=terrain.includes(i)?.4:0
  const arc=(i%2?1:-1)*(.24*(phase-.5)+.1*push)
  return {
    x:center(i),y:(phone&&i===3?.048:.065)+.009*lift,z:0,
    yaw:heading+shot.yaw+arc,
    pitch:shot.pitch+clearance+.16*(1-push)+.12*lift,
    height:shot.height+clearance*.27+.068+.18*(1-push)+.148*lift,
    fov:42,shift:0
  }
}
function portrait(side,q,close){
  const dir=side?-1:1
  return {
    x:(side?0:.05)-dir*(close?0:.042),y:(side?.123:.213)+(close?.036:0),z:dir*(close?.76:.737),
    yaw:(side?0:Math.PI)+dir*(.12-.16*q),pitch:close?.12:.09,
    height:close?.51-.018*q:.55-.028*q,fov:close?35:48,shift:0
  }
}
function shot(pose,event,phone){
  if(!event)return pose
  const q=event.phase,i=event.lane
  if(event.kind==='play'){
    const side=event.side,dir=side?-1:1,origin=center(i)
    if(q<revealEnd)return portrait(side,q/revealEnd,false)
    if(q<reachEnd){
      const {x,z}=printMark(event.after.plays,event.after.plays.length-1)
      const pan=smooth((q-revealEnd)/(reachEnd-revealEnd))
      return {x:x-dir*.033,y:.008+.025*(1-pan),z:z+dir*.027*(1-pan),
        yaw:side*Math.PI-dir*.075*(1-pan),pitch:1.31+.1*pan,height:.242-.045*pan,fov:34,shift:0}
    }
    if(q<.81){
      const rise=smooth((q-reachEnd)/(.81-reachEnd))
      const {x,z,dir:d,rank}=markFor(event.after.plays,event.after.plays.length-1)
      const tall=event.id==='volcano'||event.id==='tower'
      return {x:event.id==='tower'?origin+.085:x,y:tall?.079:.068,z,
        yaw:(d>0?Math.PI:0)+(rank?-.3:.3)*(.93-rise)+(tall?.28:0),
        pitch:.63-.41*rise,height:(tall?.314:.276)-.061*rise,fov:38,shift:0}
    }
    return portrait(1-side,(q-.81)/.19,true)
  }
  const reverse=event.reverse
  const here=mark(i,q,reverse,event.terrain,phone)
  const from=i===0?pose:mark(i-1,1,reverse,event.terrain,phone)
  const k=smooth(q/.39)
  const track=blend(from,here,k)
  // Crane above the scenery during each lateral move, then descend for the impact.
  const lift=4*k*(1-k)
  track.pitch+=lift*Math.min(.26,1.51-track.pitch)
  track.height+=lift*.27
  if(i!==3)return track
  const out=smooth((q-.69)/.31)
  const end=blend(track,pose,out)
  end.pitch+=4*out*(1-out)*Math.min(.24,1.51-end.pitch)
  return end
}

export function director(canvas){
  let pose=lens(table,canvas.clientWidth,canvas.clientHeight)
  let custom=false
  let view=0,goal={...defaults[0]},current={...goal},start=null,began=0
  function change(i,instant){
    custom=i!==0
    view=i%defaults.length
    start=instant?null:{...current}
    began=performance.now();goal={...defaults[view]}
    if(instant)current={...goal}
    return goal.name
  }
  function orbit(dx,dy){
    custom=true
    start=null
    current.yaw=turn(current.yaw-dx*.007)
    current.pitch=clamp(current.pitch+dy*.006,.24,1.51)
  }
  function zoom(delta){
    custom=true
    start=null
    current.height=clamp(current.height*Math.exp(delta*.001),.53,2.15)
  }
  const onFelt=(x,y,r)=>felt(pose,x,y,r)
  function pan(dx,dy){
    custom=true
    start=null
    const r=canvas.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
    const a=onFelt(x,y,r),b=onFelt(x+dx,y+dy,r)
    if(!a||!b)return
    current.x=clamp(current.x+a.x-b.x,-.48,.48)
    current.z=clamp(current.z+a.z-b.z,-.39,.39)
  }
  let follow=true
  function update(event){
    if(start){
      const q=sat((performance.now()-began)/750)
      current=blend(start,goal,smooth(q))
      if(q===1)start=null
    }
    const action=follow?event:null
    const w=canvas.clientWidth,h=canvas.clientHeight
    const framing=shot(current,action,w<h)
    if(action&&w<h){
      // Frame portrait close-ups with the lens. Moving back puts the West shot inside the bottle.
      const width=action.kind==='battle'?1.06:1.03
      framing.height*=width/1.16
      if(action.kind==='play'){
        framing.fov=360/Math.PI*Math.atan(Math.tan(framing.fov*Math.PI/360)*width*h/w)
      }
    }
    pose=lens(framing,w,h)
    return pose
  }
  const project=(x,y,z)=>screen(pose,x,y,z)
  function hit(x,y){
    const v=onFelt(x,y,canvas.getBoundingClientRect())
    return !v||Math.abs(v.z)>.48||Math.abs(v.x)>.545?-1:Math.max(0,Math.min(3,Math.floor((v.x+.51)/.255)))
  }
  return {
    update,project,hit,pan,orbit,zoom,change,
    next:instant=>change(view+1,instant),moving:()=>!!start,
    facingRival:()=>Math.cos(current.yaw)>=0,
    round:(number,reduced)=>{
      if(custom||!follow||reduced)return
      const base=defaults[0]
      const angles=[-.11,.16,-.16,.08,-.13]
      start={...current};began=performance.now()
      goal={...base,yaw:angles[number-1],pitch:number%2?.51:.54}
    },
    tracking:()=>follow,
    setFollow:value=>{follow=value}
  }
}
