/* Arcade formats, daily challenges and progression; no DOM dependencies. */
const Arcade = (function arcade(){
 const puzzles=[
 {b:["X","X","","O","O","","","",""],answer:2},
 {b:["O","X","","O","X","","","",""],answer:7},
 {b:["X","O","O","","X","","","",""],answer:8},
 {b:["O","","X","O","X","","","",""],answer:6},
 {b:["X","","O","X","O","","","",""],answer:6},
 {b:["O","O","X","","X","","","",""],answer:6},
 {b:["","","O","X","X","","O","",""],answer:5}
 ];
 const dayKey=(date=new Date())=>date.toISOString().slice(0,10);
 const puzzleFor=key=>puzzles[((Math.floor(Date.parse(key+"T00:00:00Z")/86400000)%puzzles.length)+puzzles.length)%puzzles.length];
 const target=format=>({single:1,best3:2,best5:3,blitz:1}[format]||1);
 const fresh=()=>({xp:0,wins:0,losses:0,draws:0,streak:0,best:0,local:0,puzzles:[],history:[]});
 const points={easy:10,medium:20,hard:35,legend:60};
 function reward(profile,entry){
  const p={...profile,puzzles:[...profile.puzzles],history:[...profile.history]};
  if(entry.type==="daily"){
   if(!entry.solved||p.puzzles.includes(entry.day))return p;
   p.puzzles=[...p.puzzles,entry.day].slice(-366);p.xp+=25;
  }else if(entry.type==="local"){p.local++;}
  else if(entry.type==="ai"){
   if(entry.result==="win"){p.wins++;p.streak++;p.best=Math.max(p.best,p.streak);p.xp+=points[entry.difficulty]||10;}
   else if(entry.result==="draw"){p.draws++;p.xp+=3;}
   else{p.losses++;p.streak=0;}
  }
  p.history=[entry,...p.history].slice(0,20);return p;
 }
 const level=xp=>Math.floor(xp/100)+1;
 const badges=p=>[{name:"First blood",desc:"Win an AI round",earned:p.wins>=1},{name:"On fire",desc:"Win 3 AI rounds in a row without a loss (draws keep the streak)",earned:p.best>=3},{name:"Rivalry",desc:"Finish 5 local rounds",earned:p.local>=5},{name:"Daily thinker",desc:"Solve 3 daily puzzles",earned:p.puzzles.length>=3},{name:"Grid master",desc:"Earn 500 XP",earned:p.xp>=500}];
 return {puzzles,dayKey,puzzleFor,target,fresh,reward,level,badges};
})();
if (typeof module !== "undefined" && module.exports) module.exports = Arcade;
