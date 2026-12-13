import {director} from './camera.js'
import {book} from './orders.js'
import {face} from './faces.js'

async function prints(){
  const result={}
  await Promise.all(Object.entries(book).map(async ([id,card])=>{
    const image=new Image()
    const svg=face(card).replace('<svg width="52" height="74"', '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="370"')
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
    await image.decode()
    result[id]=await createImageBitmap(image,{imageOrientation:'flipY'})
  }))
  return result
}

export function display(board,ready){
  const rig=director(board)
  const graphics=prints()
  let paint,live=false,frame,w,h
  function resize(){
    const scale=Math.min(devicePixelRatio,1.65,1960/board.clientWidth)
    w=Math.floor(board.clientWidth*scale)
    h=Math.floor(board.clientHeight*scale)
  }
  resize()
  function reveal(){
    if(live||!board.isConnected)return
    live=true
    ready()
  }
  function render(game,t,action,pick,focus){
    const pose=rig.update(action)
    // Keep DOM nodes, timers and gesture state on the input thread.
    const event=action&&{tracking:rig.tracking(),kind:action.kind,id:action.id,reverse:action.reverse,side:action.side,lane:action.lane,phase:action.phase,after:action.after}
    frame={w,h,pose,game,t,event,pick,focus}
    paint?.(frame)
  }
  async function start(source){
    const images=await graphics
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
    if(!board.transferControlToOffscreen||!window.Worker){
      const script=document.createElement('script')
      window.attachWorld=create=>{
        paint=create(board,images)
        paint(frame)
        reveal()
        delete window.attachWorld
        URL.revokeObjectURL(url)
        script.remove()
      }
      script.src=url
      document.head.append(script)
      return
    }
    const worker=new Worker(url)
    const canvas=board.transferControlToOffscreen()
    // Bound the queue to the most recent pose, even if the GPU falls behind.
    let pending=true,sent=frame,first=true
    worker.onmessage=()=>{
      if(!board.isConnected){
        worker.terminate()
        URL.revokeObjectURL(url)
        return
      }
      if(first){
        first=false
        URL.revokeObjectURL(url)
        requestAnimationFrame(()=>requestAnimationFrame(reveal))
      }
      pending=false
      if(frame!==sent)paint(frame)
    }
    paint=next=>{
      if(pending)return
      pending=true;sent=next
      worker.postMessage(next)
    }
    worker.postMessage({...frame,canvas,images},[canvas,...Object.values(images)])
  }
  return {render,resize,rig,start}
}
