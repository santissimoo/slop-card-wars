import {box,ell,rod,ring,cyl,curve,lathe,group,bake,sticker,random,tau,ink} from './model.js'

const chestnut=0x925139,honey=0xb16b46
function chair(g,x,z,rot){
  const seat=group(g,x,-.27,z);seat.rotation.y=rot
  for(const a of [-1,1])for(const d of [-1,1]){
    box(seat,a*.185,-.226,d*.144,.038,.45,.038,chestnut)
    if(d<0)box(seat,a*.185,.197,d*.144,.039,.424,.042,chestnut)
  }
  box(seat,0,0,0,.43,.047,.36,honey)
  box(seat,0,.318,-.15,.414,.173,.042,chestnut)
  box(seat,0,.401,-.15,.426,.023,.05,honey)
  for(let i=0;i<3;i++)box(seat,-.04+i*.067,.29+i*.031,-.172,.14,.002,.001,0x70402f)
}
function wall(root,x,z,angle){
  const g=group(root,x,-.73,z);g.rotation.y=angle
  box(g,0,1.45,0,6.6,3,.1,0xc69162)
  for(let i=-11;i<=11;i++){
    box(g,i*.288,1.45,.066,.285,3,.045,[0xdca972,0xd9a16c,0xe1b07d][(i+12)%3])
    for(let j=0;j<3;j++)box(g,i*.288+.06*Math.sin(i*j),random(i*11+j)*2.6,.089,.004,.32*random(i+j*3),.001,0xb98358)
  }
  for(let x of [-3,-1.55,1.55,3])box(g,x,1.35,.15,.18,2.87,.14,0x825336)
  for(let y of [.09,2.21])box(g,0,y,.158,6.6,.16,.17,chestnut)
  for(const x of [-1.75,1.75]){
    box(g,x,1.55,.25,1.36,1.59,.12,0x533c34)
    box(g,x,1.55,.32,1.21,1.43,.04,0xa8e5ed)
    for(let i=-2;i<=2;i++)ell(g,x+i*.21,1+random(i)*.15,.351,.17,.19,.01,0x6aa77c)
    for(let i=-1;i<=1;i++)box(g,x+i*.6,1.55,.38,.05,1.5,.05,chestnut)
    for(let i=-1;i<=1;i++)box(g,x,1.55+i*.7,.38,1.29,.05,.05,chestnut)
    box(g,x,.79,.36,1.41,.06,.3,0xbb8051)
  }
  for(let y of [.58,1.01,1.44]){
    box(g,0,y,.27,1.57,.054,.31,0x935838)
    for(let i=0;i<13;i++){
      const h=.19+.13*random(i+y)
      box(g,-.69+i*.11,y+h/2+.03,.29,.092,h,.16,[0x8d4241,0x43787d,0x938345,0x516b8a,0xbd6239][i%5])
      box(g,-.69+i*.11,y+h*.66,.373,.091,.016,.009,0xffdb84)
    }
  }
}

export function paperCard(g,x,y,z,angle,tint,back=false){
  const card=group(g,x,y,z);card.rotation.y=angle
  box(card,0,0,0,.058,.0018,.084,0xffffb7)
  box(card,0,.0012,0,.048,.00065,.071,tint)
  if(back){
    box(card,0,.002,0,.023,.0007,.023,0xffbe32).rotation.y=.785
    box(card,0,.0026,0,.011,.0007,.011,0x942814).rotation.y=.785
  }else{
    cyl(card,0,.0026,-.01,.014,.0015,0xffd788,.014,9)
    for(let d of [-1,1])box(card,d*.006,.0035,-.011,.003,.0007,.005,ink)
    box(card,0,.0021,.02,.038,.0006,.012,0xfff9d4)
  }
  return card
}
function props(g){
  const bottle=group(g,-.59,0,-.49)
  ell(bottle,.011,.001,.017,.078,.001,.085,0x396143)
  lathe(bottle,0,0,0,[[0,.001],[.047,.002],[.054,.013],[.055,.19],[.051,.211],[.022,.244],[.021,.26],[0,.26]],0x58eb53)
  cyl(bottle,0,.119,0,.056,.122,0xe4ffc2)
  cyl(bottle,0,.258,0,.019,.018,0xbeffb0)
  ring(bottle,0,.248,0,.023,.003,0x287737)
  for(let k=0;k<12;k++)rod(bottle,[.019*Math.sin(k*.52),.25,.019*Math.cos(k*.52)],[.019*Math.sin(k*.52),.268,.019*Math.cos(k*.52)],.0008,0x268c3f)
  for(let d of [-1,1]){
    const mug=group(g,d<0?-.624:.592,0,d<0?-.628:-.61)
    ell(mug,.008,.001,.015,.059,.001,.05,0x406449)
    lathe(mug,0,0,0,[[0,0],[.041,0],[.045,.106],[.039,.106],[.036,.017],[0,.017]],d>0?0xffeee2:0xe2eeff)
    ring(mug,0,.106,0,.043,.0016,0x866f63)
    cyl(mug,0,.094,0,.041,.002,0x835131)
    curve(mug,[[.042,.085,0],[.066,.088,0],[.069,.044,0],[.04,.036,0]],.006,0xffe8ce)
  }
  for(let side of [-1,1]){
    const pile=group(g,-.596,0,.14*side)
    box(pile,0,.028,0,.098,.056,.139,0xffe3ba)
    for(let i=0;i<6;i++)box(pile,0,.006+i*.008,0,.099,.0014,.14,0xb8896a)
    paperCard(pile,0,.058,0,0,side>0?0x433492:0xbd3e20,true).scale.setScalar(1.66)
  }
  const snacks=group(g,-.59,.032,.326);snacks.rotation.y=-.15
  box(snacks,0,0,0,.139,.056,.28,0xc31957)
  box(snacks,0,.001,.067,.141,.058,.136,0xffde28)
  for(let k=0;k<10;k++)ell(snacks,random(k)*.102-.051,.032,random(k+1)*.067-.042,.014,.006,.019,0xffecb5)
  for(let k of [-1,1])box(snacks,0,.004,.137*k,.14,.053,.016,0xfff7ae)
}
function lettering(root,x,y,z,lines,width,height,color,rot=0){
  const tag=sticker(root,x,y,z,width,height,ctx=>{
    ctx.fillStyle=color;ctx.textAlign='center';ctx.font='900 31px sans-serif'
    lines.forEach((line,i)=>ctx.fillText(line,50,lines.length===1?65:41+i*34,96))
  })
  tag.rotation.x=rot
}
export function room(root){
  const fixed=group(root)
  box(fixed,0,-.776,0,6.5,.065,6.5,0x898d57)
  const floor=group(fixed,0,-.74,0);floor.rotation.y=.306
  for(let i=-21;i<=21;i++){
    const x=i*.185
    for(let k=-3;k<=2;k++){
      const z=k*1.72+random(i)*1.6
      box(floor,x,0,z,.183,.024,1.715,[0xdee995,0xdbed8d,0xe2e899,0xcbd7a0,0xe9de9c,0xd8e28d][Math.floor(random(i*8+k)*6)])
      for(let j=0;j<3;j++)box(floor,x+random(i+j+k)*.13-.065,.0124,z+random(i+k+j+5)*1.24-.62,.0012,.0006,.18*random(k+i+4),0x9ea66c)
    }
  }
  wall(fixed,0,-3.04,0);wall(fixed,0,3.04,Math.PI);wall(fixed,-3.1,0,Math.PI/2);wall(fixed,3.1,0,-Math.PI/2)
  for(let x of [-1.8,1.8])for(let z of [-1.45,1.45]){
    chair(fixed,x,z,x>0?-1:1)
    ell(fixed,x,-.724,z,.32,.001,.27,0xb5bc78)
  }
  ell(fixed,.12,-.723,.15,1.09,.002,1.23,0xa1b47e)
  const seats=[]
  for(const s of [-1,1]){
    const seat=group(root,s>0?.05:0,s>0?.104:0,s>0?-.04:0)
    chair(seat,0,.882*s,s>0?Math.PI:0)
    seats[s>0?0:1]=bake(seat)
    for(const a of [-1,1]){
      box(fixed,a*.676,-.38,.684*s,.034,.7,.034,0x567275)
      rod(fixed,[.676*a,-.31,.684*s],[.676*a,-.04,.31*s],.014,0x415958)
    }
  }
  box(fixed,0,-.029,0,1.468,.05,1.497,0x456267)
  box(fixed,0,-.011,0,1.476,.018,1.5,0x96ada1)
  box(fixed,0,-.003,0,1.408,.006,1.444,0x63905b)
  props(fixed);bake(fixed,.178)
  lettering(root,-.59,.115,-.432,['TOTAL','SODA'],.091,.112, '#337d32')
  lettering(root,.605,.06,-.565,['DWEEB'],.082,.073,'#613838')
  lettering(root,-.624,.064,-.58,['COOL'],.076,.074,'#34578a')
  lettering(root,-.576,.063,.398,['CRUNCH'],.133,.053,'#712552',-Math.PI/2)
  return seats
}
