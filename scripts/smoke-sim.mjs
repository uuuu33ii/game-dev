<<<<<<< HEAD
import { newGame, pickEvents, applyChoice, advanceYear, checkEnding, isNaturalDeath, evalCondition } from '../.tmp/engine.mjs';
=======
import { newGame, pickEvents, applyChoice, advanceYear, checkEndingOnDeath, isNaturalDeath, evalCondition } from '../.tmp/engine.mjs';
>>>>>>> 87466c2 (sync: 全量工作区归档推送（美术/前端/文档更新）)
import fs from 'fs';
// 载入真实 pack（含 M3 m3_iteration）
const packs = ['sample-core','career','school','romance','random','m3_iteration'].map(p=>JSON.parse(fs.readFileSync(`src/data/packs/${p}.json`,'utf8')));
const all = packs.flatMap(p=>p.events);
// 结局判定表：直接消费 src/data/endings.json（与运行时同源）
const endings = JSON.parse(fs.readFileSync('src/data/endings.json','utf8')).endings;
const RUNS = Number(process.env.SMOKE_RUNS || 50);
let stats={runs:RUNS,ended:0,endings:{},errors:0,deathAges:[]};
for(let run=0;run<RUNS;run++){
  let s=newGame();
  try{
    for(let y=0;y<80;y++){
      const evs=pickEvents(all,s,1);
      if(evs.length){
        const e=evs[0];
        const opts=e.options.filter(o=>evalCondition(o.conditions,s));
        const opt=opts[Math.floor(Math.random()*opts.length)]||e.options[0];
        s=applyChoice(s,e,opt,'log');
      }
      s=advanceYear(s);
<<<<<<< HEAD
      const end=checkEnding(s,endings);
      if(isNaturalDeath(s)) break;
      if(end){stats.endings[end]=(stats.endings[end]||0)+1;stats.ended++;break;}
=======
      if(isNaturalDeath(s)) break;
      // 判定契约：结局仅在自然死亡时判定（ordinary 空条件兜底，逐年判定会 1 岁即终局）
>>>>>>> 87466c2 (sync: 全量工作区归档推送（美术/前端/文档更新）)
    }
    stats.deathAges.push(s.age);
    const end=checkEndingOnDeath(s,endings);
    if(end){stats.endings[end]=(stats.endings[end]||0)+1;stats.ended++;}
  }catch(err){stats.errors++;console.error('ERR',err.message);}
}
const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(a.length*p)]};
stats.deathAgeMedian=q(stats.deathAges,0.5);
console.log('SMOKE:',JSON.stringify(stats));
