export const book={
  pig:{name:'Pig',rule:'Dig up 3 strength here.',tint:'#98578d',art:'pig'},
  tower:{name:'Tower',rule:'Add 2 here for two rounds.',tint:'#3448a8',art:'tower'},
  volcano:{name:'Volcano',rule:'Scorch 3 rival strength here.',tint:'#bd4831',art:'volcano'},
  teleport:{name:'Teleport',rule:'Pull 1 from each neighbor. Add 2.',tint:'#218997',art:'teleport'},
  castle:{name:'Castle',rule:'Add 4 here. Lose 1 in the next lane.',tint:'#3d73be',art:'castle'},
  swamp:{name:'Swamp',rule:'Steal 2 strength from this lane.',tint:'#156977',art:'swamp'},
  corn:{name:'Cornfield',rule:'Add 1 to all four lanes.',tint:'#bf721f',art:'corn'},
  school:{name:'Schoolhouse',rule:'Add 2 here and 2 in the next lane.',tint:'#274198',art:'school'}
}
export const places=['West','Creek','Vale','East']
const pack=['swamp','castle','school','corn','volcano','pig','tower','teleport']
const fresh=()=>[0,0,0,0]
const rosters=[[3,4,4,3],[5,2,3,4],[3,3,5,3],[4,5,3,2],[2,4,4,5]]
export function begin(){
  return {round:1,score:[0,0],hand:['pig','tower','volcano','teleport'],deck:0,
    strength:[rosters[0].slice(),[4,3,4,4]],towers:[fresh(),fresh()],plays:[],winner:null}
}
export function order(state,side,lane,id){
  const g=structuredClone(state),team=g.strength[side],foe=g.strength[1-side]
  const next=(lane+1)%4,prev=(lane+3)%4
  switch(id){
    case 'pig':team[lane]+=3;break
    case 'tower':team[lane]+=2;g.towers[side][lane]+=2;break
    case 'volcano':foe[lane]=Math.max(0,foe[lane]-3);break
    case 'teleport':
      team[lane]+=2
      for(const j of [next,prev])if(team[j]){team[j]--;team[lane]++}
      break
    case 'castle':team[lane]+=4;team[next]=Math.max(0,team[next]-1);break
    case 'swamp':{
      const take=Math.min(2,foe[lane]);team[lane]+=take;foe[lane]-=take;break
    }
    case 'corn':team.forEach((n,i)=>team[i]++);break
    case 'school':team[lane]+=2;team[next]+=2;break
  }
  g.plays.push({side,lane,id})
  if(!side)g.hand[g.hand.indexOf(id)]=null
  return g
}
export function reply(g){
  const options=[]
  const picks=[['pig','volcano'],['tower','school'],['teleport','castle'],['corn','pig'],['swamp','teleport']][g.round-1]
  for(const id of picks)for(let i=0;i<4;i++){
    const next=order(g,1,i,id)
    const merit=next.strength[1].reduce((v,n,j)=>{
      const d=n-next.strength[0][j]
      return v+Math.sign(d)*3+Math.min(1,Math.max(-1,d*.23))
    },Math.random()*.95)
    options.push({next,merit})
  }
  return options.sort((a,b)=>b.merit-a.merit)[0].next
}
export function finish(g){
  const n=structuredClone(g)
  const wins=g.strength[0].map((v,i)=>Math.sign(v-g.strength[1][i]))
  for(const w of wins)if(w)n.score[w>0?0:1]++
  if(n.round===5){
    n.winner=n.score[0]===n.score[1]?'Even stevens!':n.score[0]>n.score[1]?'You win!':'Rival wins!'
    return n
  }
  n.round++
  n.plays=[]
  for(let s=0;s<2;s++){
    n.towers[s]=[0,1,2,3].map(i=>g.plays.filter(p=>p.lane===i&&p.id==='tower'&&p.side===s).length*2)
    for(let i=0;i<4;i++)n.strength[s][i]=rosters[n.round-1][s?3-i:i]+n.towers[s][i]
  }
  for(let k=0;k<n.hand.length;k++)if(!n.hand[k]){
    let id
    do{id=pack[n.deck++%pack.length]}while(n.hand.includes(id))
    n.hand[k]=id
  }
  return n
}
