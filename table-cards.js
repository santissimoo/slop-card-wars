import * as T from 'three'
import {box,group,mix,smooth,ell,cyl,sticker,V,bake,curve} from './model.js'
import {printMark,tray,revealEnd,reachEnd} from './marks.js'

function landscape(world,racks,j){
  const i=j%4,side=j>=4
  const {x,z,dir,spacing}=tray(i,side)
  const width=side?.151:.222,mid=x+(side?spacing/2:0)
  box(racks,mid,.0004,z,width,.0008,.105,side?0xbca15d:0x9dbac2)
  box(racks,mid,.0009,z,width-.005,.0004,.1,0x48754c)
  const card=group(world,x-dir*spacing,.002,z)
  card.rotation.y=side?Math.PI:0
  const face=sticker(card,0,0,0,.056,.081,c=>{
    const ink=side?'#762f21':'#182955',light=side?'#fff09a':'#cdfbff'
    const block=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    const path=(data,color)=>{c.fillStyle=color;c.fill(new Path2D(data))}
    const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    block(0,0,100,100,'#fff7c8')
    block(6,4,88,69,side?['#fa8842','#ffcf60','#e48141','#d79d73'][i]:['#75abf4','#66d6cf','#b998e2','#418cea'][i])
    dot(i===1?68:26,23,13,light)
    if(i===0){
      path('M6 73V54L50 12L94 54V73Z',ink)
      path('M23 54V38L50 14L77 38V61H23Z',light)
      path('M15 39L50 8L85 39H71L50 21L29 39Z',ink)
      block(42,41,16,24,ink)
    }else if(i===1){
      path('M6 32L31 13L55 35L94 24V73H6Z',ink)
      path('M43 33Q95 37 61 50Q37 59 83 73H24Q5 58 40 50Q74 39 43 33Z',light)
      block(20,40,4,22,light)
      path('M9 49L22 23L35 49Z',light)
    }else if(i===2){
      block(6,57,88,16,ink)
      for(const x of [25,50,75]){
        const y=x===50?10:22
        block(x-2,y+10,4,51-y,ink)
        path('M'+x+' '+y+'q-17 10 0 22q17 -12 0 -22Z',light)
        path('M'+x+' '+(y+27)+'q-16 -4 -15 -16q14 4 15 16q16 -4 15 -16q-14 4 -15 16Z',ink)
      }
    }else if(side){
      path('M6 54Q40 39 94 55V73H6Z M43 65L48 40L28 32L24 14L33 29L48 32L54 8L58 40L78 21L73 36L57 46L62 65Z',ink)
    }else{
      block(14,31,72,42,ink)
      for(const x of [14,43,72])block(x,19,14,13,ink)
      for(const x of [24,64])block(x,39,9,12,light)
      path('M40 73V60Q50 45 60 60V73Z',light)
    }
    c.fillStyle='#332328';c.textAlign='center';c.font='bold 17px Georgia'
    c.fillText(['WEST','CREEK','VALE','EAST'][i],50,92)
  })
  face.rotation.x=-Math.PI/2
}
function reachingHand(world,side){
  const tint=side?0xffda20:0xffe2b5,dir=side?-1:1
  const arm=group(world),palm=group(arm)
  const wrist=cyl(arm,0,0,0,.013,1,tint,.015,12)
  const up=V(0,1,0),elbow=V(side?.174:-.108,side?.024:.088,dir*.741)
  curve(arm,[side?[.134,.057,-.857]:[-.083,.084,.79],
    side?[.166,.018,-.796]:[-.101,.077,.764],elbow.toArray()],.015,tint)
  ell(arm,...elbow.toArray(),.015,.015,.015,tint)
  const delta=V(0,0,0)
  ell(palm,0,0,0,.022,.012,.024,tint)
  for(let k=-1;k<=1;k++)ell(palm,k*.011,0,-.018,.006,.007,.018-Math.abs(k)*.004,tint)
  ell(palm,-.018,-.003,-.006,.009,.009,.013,tint)
  return (card,q,show=0)=>{
    arm.visible=!!card&&q<reachEnd
    if(!arm.visible)return
    const back=smooth((q-.324)/(reachEnd-.324))
    palm.position.copy(card.position)
    palm.position.x+=dir*mix(.017,.021,show)
    palm.position.y+=mix(.015,-.054,show)+.054*back
    palm.position.z+=dir*mix(.071,.012,show)
    palm.position.lerp(elbow,back)
    palm.rotation.y=side?Math.PI:0
    delta.subVectors(palm.position,elbow)
    wrist.position.copy(elbow).addScaledVector(delta,.5)
    wrist.scale.y=delta.length()
    wrist.quaternion.setFromUnitVectors(up,delta.normalize())
  }
}

export function cards(world,images){
  const faces={}
  for(const [id,bitmap] of Object.entries(images)){
    const map=new T.Texture(bitmap)
    map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;map.anisotropy=4
    faces[id]=new T.MeshBasicMaterial({map,side:T.DoubleSide})
  }
  const geo=new T.PlaneGeometry(.079,.113)
  function stock(){
    const card=group(world)
    const print=new T.Mesh(geo,faces.pig)
    print.rotation.x=-Math.PI/2
    print.position.y=.0012
    card.add(print)
    box(card,0,0,0,.079,.002,.113,0xffe7ac)
    return {card,print}
  }
  const piles=Array.from({length:3},stock)
  const racks=group(world)
  for(let j=0;j<8;j++)landscape(world,racks,j)
  bake(racks,0)
  const hands=[reachingHand(world,0),reachingHand(world,1)]
  return (game,event)=>{
    const play=event?.kind==='play'
    const plays=play?event.after.plays:game.plays
    for(const hand of hands)hand(null,1)
    piles.forEach(({card,print},j)=>{
      const move=plays[j]
      card.visible=!!move
      if(!move)return
      const {id,side}=move
      const {x,z,dir}=printMark(plays,j)
      const falling=play&&j===plays.length-1
      const q=falling?event.phase:1
      // Cut on the reach. With a fixed camera, show the full trip from hand to tray.
      const show=event?.tracking?Number(q<revealEnd):1-smooth((q-.08)/.14)
      const lift=1-smooth((q-revealEnd)/.127)
      const raise=smooth(q/revealEnd)
      print.material=faces[id]
      card.position.set(mix(x,side?.177:-.127,show),
        mix(.0023+.049*lift,(side?.117:.195)+.023*raise,show),
        mix(z+dir*.033*lift,dir*(.652-.02*raise),show))
      card.rotation.set(dir*mix(.24*lift,-1.42,show),
        Math.PI*mix(side,1-side,show)+dir*mix(.038*lift,.12-.078*raise,show),0)
      if(falling)hands[side](card,q,show)
      card.scale.setScalar(mix(.74+.085*lift,1,show))
    })
  }
}
