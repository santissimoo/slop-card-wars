import {smooth} from './motion.js'
import {center} from './lanes.js'

export const revealEnd=.2
export const reachEnd=.43

export function tray(lane,side){
  const dir=side?-1:1
  return {x:center(lane),z:side?-.587:.51,dir,spacing:.071}
}

export function printMark(plays,index){
  const {side,lane}=plays[index]
  const {x,z,dir,spacing}=tray(lane,side)
  const slot=plays.slice(0,index).filter(m=>m.side===side&&m.lane===lane).length
  return {x:x+dir*spacing*slot,z,dir}
}

export function markFor(plays,index){
  const {lane,side,id}=plays[index]
  const half=side^(id==='volcano'?1:0)
  const rank=plays.slice(0,index).filter(m=>m.lane===lane&&(m.side^(m.id==='volcano'?1:0))===half).length
  const dir=half?-1:1
  return {x:center(lane)+(rank===1?.059:rank===2?.013:-.049),z:dir*(rank===2?.229:.145),dir,rank}
}

// Hide neighboring projections only while the moving lens is down on the battlefield.
export function laneFocus(event,lane){
  if(!event?.tracking||event.kind!=='battle')return 1
  const i=event.lane,q=event.phase
  if(lane===i)return i===0?1:smooth((q-.045)/.24)
  if(i===3&&q>.72)return smooth((q-.72)/.28)
  if(i===0||lane===i-1)return 1-smooth(q/.21)
  return 0
}
