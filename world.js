import * as T from 'three'
import {cards} from './table-cards.js'
import {room} from './room.js'
import {players} from './players.js'
import {battlefield} from './battlefield.js'

function createWorld(canvas,images){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.setClearColor(0xf3e4ab)
  const world=new T.Scene()
  const camera=new T.PerspectiveCamera(40,1,.003,36)
  const skew=new T.Matrix4()
  const seats=room(world)
  const act=players(world,seats),play=battlefield(world),deal=cards(world,images)
  let width,height
  return ({w,h,pose:p,game,t,event,pick,focus})=>{
    if(w!==width||h!==height){
      width=w;height=h
      renderer.setSize(w,h,false)
    }
    const {distance,c,s,shift}=p
    camera.aspect=p.aspect
    camera.fov=p.fov
    camera.near=Math.max(.003,distance-1.77)
    camera.position.set(p.x+p.back*distance*c,p.y+distance*s,p.z+p.right*distance*c)
    camera.lookAt(p.x,p.y,p.z)
    camera.updateProjectionMatrix()
    if(shift){
      skew.set(1,shift*s,-shift*c,-shift*c*distance,0,1,0,0,0,0,1,0,0,0,0,1)
      camera.projectionMatrix.multiply(skew)
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    }
    deal(game,event)
    act(t,event,camera,p)
    play(game,t,event,pick,focus)
    renderer.render(world,camera)
  }
}

if(typeof document==='undefined'){
  let render
  self.onmessage=({data})=>{
    if(data.canvas)render=createWorld(data.canvas,data.images)
    render(data)
    self.postMessage('rendered')
  }
}else window.attachWorld(createWorld)
