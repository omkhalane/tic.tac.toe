const {test}=require("node:test");
const A=require("../arcade.js");
test("Daily puzzles, series targets and progression",()=>{(function verify(A){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 for(const p of A.puzzles){check(p.b.filter(x=>x==="X").length===2&&p.b.filter(x=>x==="O").length===2,"legal puzzle");const winning=p.b.map((x,i)=>{const b=p.b.slice();b[i]="X";return x===""&&wins.some(l=>l.every(j=>b[j]==="X"))?i:-1}).filter(i=>i>=0);check(winning.length===1&&winning[0]===p.answer,"unique solution");}
 let p=A.fresh();p=A.reward(p,{type:"ai",result:"win",difficulty:"hard"});check(p.xp===35&&p.wins===1&&p.streak===1,"win");p=A.reward(p,{type:"ai",result:"draw"});check(p.streak===1&&p.xp===38,"draw");p=A.reward(p,{type:"ai",result:"loss"});check(p.streak===0&&p.best===1,"loss");p=A.reward(p,{type:"daily",day:"2026-11-28",solved:true});p=A.reward(p,{type:"daily",day:"2026-11-28",solved:true});check(p.xp===63&&p.puzzles.length===1,"daily dedup");p=A.reward(p,{type:"local",result:"X"});check(p.local===1&&p.xp===63,"local no farming");check(A.target("best5")===3&&A.level(100)===2,"progress");check(A.puzzleFor("2026-11-28")===A.puzzleFor("2026-12-05"),"daily rotation");return "7 puzzles and progression checks passed";
})(A);});
