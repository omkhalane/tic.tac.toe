const { test } = require("node:test");
const E = require("../engine.js");
test("Game rules, AI tactics, invalid moves, immutability and exhaustive Legend defense", () => {
  (function checks(E){
 const assert=(c,msg)=>{if(!c)throw Error(msg);};
 for(const line of E.lines)for(const mark of ["X","O"]){const b=E.empty();line.forEach(i=>b[i]=mark);assert(E.outcome(b).winner===mark,"winning line");assert(E.play(b, E.available(b)[0],mark)===null,"terminal board");}
 const draw=["X","O","X","X","O","O","O","X","X"];assert(E.outcome(draw).winner==="draw","draw");assert(E.choose(draw,"legend")===null,"terminal AI");
 const b=["X","X","","O","","","","",""];assert(E.choose(b,"medium")===2,"block");assert(E.choose(b,"hard")===2,"hard block");
 const c=["O","O","","X","X","","X","",""];assert(E.choose(c,"medium")===2,"win before block");
 assert(E.choose(E.empty(),"hard",()=>0)===4,"hard center");assert(E.choose(E.empty(),"easy",()=>0)===0,"easy random");assert(E.choose(E.empty(),"medium",()=>0)===0,"medium random");
 const original=E.empty();const next=E.play(original,0,"X");assert(original[0]===""&&next[0]==="X","immutable");assert(E.play(next,0,"O")===null&&E.play(next,9,"O")===null&&E.play(next,1,"?")===null,"invalid move");
 let terminal=0;function walk(board,mark){const result=E.outcome(board);if(result){terminal++;assert(result.winner!=="X","legend lost");return;}if(mark==="X"){for(const i of E.available(board))walk(E.play(board,i,"X"),"O");}else{const i=E.choose(board,"legend");assert(E.available(board).includes(i),"legal AI");walk(E.play(board,i,"O"),"X");}}walk(E.empty(),"X");
 return terminal;
})(E);
});
