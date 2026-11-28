/* Pure game rules, shared by browser and Node tests. */
const TicTacToe = (function makeEngine(){
 const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const empty=()=>Array(9).fill("");
 const available=b=>b.map((v,i)=>v===""?i:-1).filter(i=>i!==-1);
 function outcome(b){for(const line of lines){if(b[line[0]]&&line.every(i=>b[i]===b[line[0]]))return {winner:b[line[0]],line};}return available(b).length?null:{winner:"draw",line:[]};}
 function play(b,i,mark){if(!Number.isInteger(i)||i<0||i>8||b[i]!==""||outcome(b)||!["X","O"].includes(mark))return null;const copy=b.slice();copy[i]=mark;return copy;}
 function immediate(b,mark){return available(b).find(i=>outcome(play(b,i,mark))?.winner===mark);}
 function minimax(b,mark,depth=0){const result=outcome(b);if(result)return {score:result.winner==="O"?10-depth:result.winner==="X"?depth-10:0};let best={score:mark==="O"?-Infinity:Infinity};for(const i of available(b)){const score=minimax(play(b,i,mark),mark==="O"?"X":"O",depth+1).score;if(mark==="O"?score>best.score:score<best.score)best={index:i,score};}return best;}
 function choose(b,mode,rng=Math.random){if(outcome(b))return null;const moves=available(b);const random=()=>moves[Math.floor(rng()*moves.length)];if(mode==="easy")return random();if(mode==="legend")return minimax(b,"O").index;const win=immediate(b,"O");if(win!==undefined)return win;const block=immediate(b,"X");if(block!==undefined)return block;if(mode==="hard"){if(b[4]==="")return 4;const corners=[0,2,6,8].filter(i=>b[i]==="");if(corners.length)return corners[Math.floor(rng()*corners.length)];}return random();}
 return {lines,empty,available,outcome,play,choose,minimax};
})();
if (typeof module !== "undefined" && module.exports) module.exports = TicTacToe;
