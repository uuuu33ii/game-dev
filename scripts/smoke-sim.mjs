import { newGame, pickEvents, applyChoice, advanceYear, checkEnding, isNaturalDeath, evalCondition } from '../.tmp/engine.mjs';
import fs from 'fs';
// 载入真实 pack
const packs = ['sample-core','career','school','romance','random'].map(p=>JSON.parse(fs.readFileSync(`src/data/packs/${p}.json`,'utf8')));
const all = packs.flatMap(p=>p.events);
// 结局判定表（来自莎士比亚草案）
const endings = [
  {id:'legend', conditions:{attr:{intellect:{gte:90},charm:{gte:80}},flag:{has:['employed']}}},
  {id:'fulfilled', conditions:{attr:{mood:{gte:70},money:{gte:300}}}},
  {id:'hermit', conditions:{attr:{fate:{gte:80}}}},
  {id:'regret', conditions:{attr:{health:{lte:30}}}},
  {id:'downfall', conditions:{attr:{money:{lte:5},mood:{lte:30}}}},
  {id:'ordinary', conditions:{}},
];
let stats={ended:0,endings:{},errors:0};
for(let run=0;run<50;run++){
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
      const end=checkEnding(s,endings);
      if(isNaturalDeath(s)) break;
      if(end){stats.endings[end]=(stats.endings[end]||0)+1;stats.ended++;break;}
    }
  }catch(err){stats.errors++;console.error('ERR',err.message);}
}
console.log('SMOKE:',JSON.stringify(stats));
