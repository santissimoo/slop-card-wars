import {box,ell,curve,lathe,group,bake,ink,sat} from './model.js'
import {paperCard} from './room.js'
import {reachEnd} from './marks.js'
const gold=0xffda20,cream=0xffe2b5,white=0xfffefa,black=0x17121b
function fan(root,red){
  const g=group(root,0,.057,.192)
  for(let i=-2;i<=2;i++){
    const card=paperCard(g,i*.017,.005-Math.abs(i)*.005,i*.0015,0,red?0xe32715:0x403cc2,true)
    card.rotation.set(1.36,0,-i*.16)
    card.scale.setScalar(.7)
  }
  for(let j=0;j<3;j++)ell(g,-.028-j*.008,-.018,.009,.006,.014,.006,red?gold:cream)
  bake(g)
  const grip=group(g)
  for(let j=0;j<3;j++)ell(grip,.028+j*.008,-.018,.009,.006,.014,.006,red?gold:cream)
  return {cards:g,grip:bake(grip)}
}
function dog(root,arm){
  const body=group(root)
  lathe(body,0,-.229,0,[[0,0],[.11,.018],[.145,.076],[.154,.203],[.152,.304],[.146,.34],[.12,.36],[0,.36]],gold)
  for(let d of [-1,1]){
    curve(body,[[d*.078,-.185,.06],[d*.083,-.192,.151],[d*.101,-.386,.109],[d*.108,-.39,.18]],.023,gold)
    ell(body,d*.102,-.395,.175,.038,.024,.052,gold)
    curve(d>0?arm:body,[[d*.141,.057,0],[d*.15,-.028,.088],[d*.098,-.01,.171],[d*.042,.035,.189]],.015,gold)
  }
  curve(body,[[0,-.135,-.09],[.13,-.141,-.16],[.185,-.093,-.16],[.193,-.07,-.14]],.022,gold)
  bake(body)
  const head=group(root,0,.123,0)
  const skull=group(head)
  ell(skull,0,0,0,.155,.153,.149,gold)
  for(let d of [-1,1]){
    ell(skull,d*.148,.003,-.003,.02,.047,.029,0x9d581b)
    ell(skull,d*.147,.006,-.002,.021,.047,.03,gold)
  }
  const arch=[[-.039,-.049,.142],[-.041,-.019,.154],[-.028,.006,.155],[.001,.009,.158],[.032,.002,.156],[.047,-.022,.148],[.039,-.049,.141]]
  curve(skull,arch,.0132,black)
  curve(skull,arch.map(([x,y,z])=>[x,y+.0015,z+.0035]),.0123,0xffc725)
  ell(skull,0,-.008,.169,.019,.014,.012,black)
  bake(skull,.093)
  const eyes=group(head,0,.023,.138)
  for(let d of [-1,1]){
    ell(eyes,.065*d,0,0,.052,.054,.023,0x100d12)
    ell(eyes,.065*d,.001,.008,.0398,.0402,.023,white)
  }
  bake(eyes,.016)
  const mouth=group(head,0,-.04,.15)
  ell(mouth,0,0,0,.024,.012,.005,black)
  ell(mouth,0,-.004,.005,.012,.004,.002,0xfd8077)
  bake(mouth)
  return {head,eyes,mouth}
}
function kid(root,arm){
  const body=group(root)
  lathe(body,0,-.235,0,[[.073,0],[.114,.032],[.121,.13],[.123,.224],[.093,.244],[0,.25]],0x27bcec)
  ell(body,0,-.063,-.105,.138,.145,.064,0x5abd39)
  ell(body,0,-.022,-.11,.137,.106,.061,0xbcec62)
  for(let d of [-1,1]){
    ell(body,.106*d,-.029,.002,.041,.058,.105,0x80d846)
    ell(body,.133*d,-.035,.002,.036,.04,.081,0x18b4e8)
    curve(d>0?arm:body,[[.135*d,-.02,.048],[.158*d,-.032,.141],[.103*d,.023,.179],[.042*d,.036,.193]],.015,cream)
    curve(body,[[.067*d,-.189,.053],[.093*d,-.19,.159],[.095*d,-.365,.141]],.024,cream)
    ell(body,d*.07,-.191,.091,.053,.049,.072,0x1a69ab)
    ell(body,.095*d,-.386,.155,.029,.047,.034,white)
    ell(body,.095*d,-.42,.178,.041,.032,.064,black)
  }
  bake(body)
  const head=group(root,0,.086,0)
  const skull=group(head)
  lathe(skull,0,-.099,0,[[0,0],[.083,.001],[.134,.012],[.156,.047],[.158,.154],[.151,.202],[.122,.221],[.048,.224],[0,.223]],white)
  for(const d of [-1,1])ell(skull,d*.123,.122,0,.034,.062,.042,white)
  ell(skull,0,.019,.115,.123,.086,.057,0xffe0b1)
  bake(skull,.12)
  const eyes=group(head,0,.036,.166)
  for(const d of [-1,1])ell(eyes,d*.051,0,0,.006,.007,.004,black)
  bake(eyes)
  const mouth=group(head,0,.012,.173)
  curve(mouth,[[-.021,0,0],[0,-.007,.001],[.021,.002,0]],.0026,ink)
  bake(mouth)
  return {head,eyes,mouth}
}
export function players(world,seats){
  const pair=[1,-1].map((d,i)=>{
    const g=group(world,0,0,d*.889)
    g.rotation.y=i?.23:Math.PI-.045
    if(!i){g.position.y=.104;g.position.x=.05;g.position.z=.842}
    const arm=group(g)
    return {...(i?dog:kid)(g,arm),root:g,arm:bake(arm),...fan(g,!!i)}
  })
  return (t,event,camera,pose)=>{
    pair.forEach(({head,eyes,mouth,cards,root,arm,grip},i)=>{
      const fromBehind=(camera.position.z-root.position.z)*(i?-1:1)>-.11
      const nearSeat=fromBehind&&Math.abs(camera.position.x)<.86&&camera.position.y<1.3
      const inFront=pose.aspect<1&&Math.abs(pose.shift)<.01&&pose.right*(i?-1:1)>.42
      seats[i].visible=root.visible=!(nearSeat||inFront)
      const battle=event?.kind==='battle'
      const play=event?.kind==='play'&&event.side===i
      const q=event?.phase||0
      arm.visible=grip.visible=!(play&&q<reachEnd)
      const reaction=event?.kind==='play'&&!play?Math.sin(Math.PI*sat((q-.74)/.33)):0
      const pulse=battle?Math.sin(Math.PI*sat((q-.39)/.54)):reaction
      head.rotation.set(-.082+.038*Math.sin(t*1.8+i)-pulse*.18,(event?(event.lane-1.5)*.094:.068*Math.sin(t*.77))*(i?1:-1),.018*Math.sin(t+i)+pulse*.07)
      eyes.scale.y=1+(i?-.56:.28)*reaction-.96*Math.sin(Math.PI*sat(((t+.77*i)%4.7-4.3)/.16))
      mouth.scale.y=(i?.27:.7)+pulse*1.4+reaction*.7
      mouth.rotation.z=.11*Math.sin(t)+reaction*.16
      cards.position.y=.043+.002*Math.sin(t*3+i)+(play?.018*Math.sin(q*3.14):0)
      cards.rotation.y=Math.sin(t*1.4)*.034
    })
  }
}
