/* Browser controller. All round transitions go through finish / startRound. */
(()=>{
"use strict";
const E=TicTacToe,A=Arcade,$=id=>document.getElementById(id);
const hints={easy:"Random legal moves.",medium:"Takes wins and blocks immediate threats.",hard:"Tactical play with center and corner preference.",legend:"Perfect minimax search. A draw is a victory of sorts."};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
let profile={...A.fresh(),...read("grid03-profile",{})};
let prefs={theme:"night",sound:false,...read("grid03-prefs",{})};
let state=E.empty(),moves=[],phase="idle",turn="X",mode="ai",difficulty="easy",human="X",format="single",names={X:"Player 1",O:"Computer"},score={X:0,O:0,draw:0},round=1,result=null,seriesDone=false,puzzle=null,day=null,aiTimer=null,tick=null,deadline=0,hintIndex=-1,audio=null,confettiTimer=null;
const other=m=>m==="X"?"O":"X";
const cells=Array.from({length:9},(_,i)=>{
 const b=document.createElement("button");b.type="button";b.className="cell";b.addEventListener("click",()=>place(i));b.addEventListener("keydown",ev=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[ev.key];if(d!==undefined){ev.preventDefault();cells[(i+d+9)%9].focus();}});$("board").append(b);return b;
});
function cancel(){clearTimeout(aiTimer);clearInterval(tick);aiTimer=null;tick=null;deadline=0;}
function stopConfetti(){clearTimeout(confettiTimer);$("confetti").replaceChildren();}
function sound(kind){
 if(!prefs.sound)return;
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audio??=new C();if(audio.state==="suspended")audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type="sine";o.frequency.setValueAtTime(kind==="win"?660:kind==="loss"?180:turn==="X"?440:330,t);o.frequency.exponentialRampToValueAtTime(kind==="win"?990:220,t+.13);g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.19);}catch{}
}
function celebrate(){stopConfetti();if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;for(let i=0;i<24;i++){const el=document.createElement("i");el.style.setProperty("--i",i);el.style.setProperty("--drift",(i%2?1:-1)*(35+i*7)+"px");$("confetti").append(el);}confettiTimer=setTimeout(stopConfetti,850);}
function profileView(){
 $("xp").textContent=profile.xp+" XP";$("level").textContent="LVL "+String(A.level(profile.xp)).padStart(2,"0");$("xp-progress").value=profile.xp%100;$("xp-next").textContent=(100-profile.xp%100)+" XP to next level";
 for(const key of ["wins","losses","draws"])$(key).textContent=profile[key];
 const total=profile.wins+profile.losses+profile.draws;$("rate").textContent=(total?Math.round(profile.wins/total*100):0)+"%";$("streak").textContent=profile.best;
 $("daily-state").textContent=profile.puzzles.includes(A.dayKey())?"Today's reward collected. Replay for practice.":"Find today's winning square. +25 XP.";
 $("badges").replaceChildren();for(const item of A.badges(profile)){const row=document.createElement("div");row.className="achievement"+(item.earned?" earned":"");const icon=document.createElement("span");icon.textContent=item.earned?"✦":"◇";const body=document.createElement("div"),name=document.createElement("strong"),desc=document.createElement("small");name.textContent=item.name;desc.textContent=item.desc;body.append(name,desc);row.append(icon,body);$("badges").append(row);}
 $("history").replaceChildren();if(!profile.history.length){const p=document.createElement("p");p.className="hint";p.textContent="Your completed rounds will appear here."; $("history").append(p);}else for(const h of profile.history){const row=document.createElement("div");row.className="history-row";const name=document.createElement("strong"),detail=document.createElement("span"),time=document.createElement("small");name.textContent=h.type==="daily"?"Daily puzzle":h.type==="local"?"Local multiplayer":"vs AI · "+h.difficulty;detail.textContent=h.type==="daily"?"Solved":h.type==="local"?(h.result==="draw"?"Draw":h.result+" wins"):h.result;time.textContent=h.day;row.append(name,detail,time);$("history").append(row);}
}
function applyPrefs(){if(!["night","light","neon"].includes(prefs.theme))prefs.theme="night";document.documentElement.dataset.theme=prefs.theme;$("theme").value=prefs.theme;$("sound").textContent=prefs.sound?"Sound on":"Sound off";$("sound").setAttribute("aria-pressed",String(!!prefs.sound));save("grid03-prefs",prefs);}
function setupView(){const local=document.querySelector('input[name="mode"]:checked').value==="local";$("local-options").hidden=!local;$("ai-options").hidden=local;$("mode-hint").textContent=hints[$("difficulty").value];}
const playable=()=>phase==="turn"&&(mode==="local"||mode==="daily"||turn===human);
function render(message){
 const won=E.outcome(state);for(let i=0;i<9;i++){const b=cells[i],m=state[i];b.textContent=m==="X"?"×":m==="O"?"○":"";b.className="cell"+(m?" "+m.toLowerCase():"")+(won?.line.includes(i)?" winning":"")+(hintIndex===i?" suggested":"");b.setAttribute("aria-label","Row "+(Math.floor(i/3)+1)+", column "+(i%3+1)+": "+(m||"empty")+(hintIndex===i?", suggested move":""));b.setAttribute("aria-disabled",String(!playable()||!!m));}
 if(message!==undefined)$("status").textContent=message;
 for(const m of ["X","O"]){const l=m.toLowerCase();$(l+"-name").textContent=names[m];$(l+"-score").textContent=score[m];$(l+"-duel").classList.toggle("active",phase==="turn"&&turn===m);}
 $("mode-tag").textContent=mode==="daily"?"Daily puzzle":(mode==="local"?"Local":difficulty[0].toUpperCase()+difficulty.slice(1))+" · "+({single:"Classic",best3:"First to 2",best5:"First to 3",blitz:"Blitz"}[format]);
 $("round-info").textContent=mode==="daily"?"Find the winning move":"Round "+round+" · Draws "+score.draw+(format==="best3"||format==="best5"?" · Target "+A.target(format):"");
 $("result").hidden=!result;if(result){$("result-title").textContent=result.title;$("result-detail").textContent=result.detail;}
 $("restart").disabled=phase!=="finished";$("restart").textContent=mode==="daily"?"Try again":seriesDone?"Rematch":"Next round";
 $("reset").disabled=phase==="idle";$("undo").disabled=phase!=="turn"||mode==="daily"||format==="blitz"||!moves.some(m=>mode==="local"||m.mark===human);
 $("hint").disabled=!playable()||mode==="daily"||format==="blitz";$("clock").hidden=format!=="blitz"||phase!=="turn"||mode==="daily";$("timer-bar").hidden=$("clock").hidden;
}
function showTurn(){render(mode==="daily"?"Find the one move that wins.":mode==="ai"&&turn!==human?"Computer is thinking…":names[turn]+", your move.");}
function startClock(){if(format!=="blitz"||mode==="daily")return;deadline=performance.now()+10000;const update=()=>{if(phase!=="turn")return;const ms=Math.max(0,deadline-performance.now());$("clock").textContent=Math.ceil(ms/1000)+"s";$("timer-bar").value=ms/100;if(ms===0)finish(other(turn),"timeout");};update();tick=setInterval(update,100);}
function bestMove(b,mark){if(mark==="O")return E.choose(b,"legend");return E.choose(b.map(v=>v==="X"?"O":v==="O"?"X":""),"legend");}
function aiMove(){if(phase!=="turn"||mode!=="ai"||turn===human)return;const adapted=turn==="O"?state:state.map(v=>v==="X"?"O":v==="O"?"X":"");const i=E.choose(adapted,difficulty);if(Number.isInteger(i))applyMove(i);}
function beginTurn(){cancel();hintIndex=-1;showTurn();startClock();if(mode==="ai"&&turn!==human)aiTimer=setTimeout(aiMove,380);}
function startRound(){cancel();stopConfetti();state=mode==="daily"?puzzle.b.slice():E.empty();moves=[];turn="X";phase="turn";hintIndex=-1;result=null;beginTurn();}
function finish(winner,reason="board"){
 if(phase!=="turn")return;cancel();phase="finished";hintIndex=-1;
 if(mode==="daily"){
  const solved=winner==="X";const already=profile.puzzles.includes(day);if(solved){profile=A.reward(profile,{type:"daily",day,solved:true});save("grid03-profile",profile);celebrate();}
  result={title:solved?"Puzzle solved!":"Not quite.",detail:solved?(already?"Practice complete.":"Daily reward +25 XP."):"Try again and look for two X marks in a line."};sound(solved?"win":"loss");
 }else{
  score[winner]++;seriesDone=score.X>=A.target(format)||score.O>=A.target(format);
  const outcome=winner==="draw"?"draw":winner===human?"win":"loss";
  profile=A.reward(profile,{type:mode,result:mode==="local"?winner:outcome,difficulty,day:A.dayKey()});save("grid03-profile",profile);
  result={title:winner==="draw"?"It's a draw!":names[winner]+(seriesDone?" wins the match!":" wins the round!"),detail:reason==="timeout"?names[other(winner)]+" ran out of time.":winner==="draw"?"No winner this round.":seriesDone?"Start a rematch or change your settings.":"Ready for the next round."};
  if(winner!=="draw"&&(mode==="local"||winner===human)){celebrate();sound("win");}else if(winner!=="draw")sound("loss");
 }
 profileView();render(result.title);
}
function applyMove(i){
 if(phase!=="turn")return;
 if(format==="blitz"&&mode!=="daily"&&deadline&&performance.now()>=deadline){finish(other(turn),"timeout");return;}
 const b=E.play(state,i,turn);if(!b)return;moves.push({i,mark:turn});state=b;sound("move");
 if(mode==="daily"){finish(i===puzzle.answer?"X":"O");return;}
 const end=E.outcome(state);if(end){finish(end.winner);return;}turn=other(turn);beginTurn();
}
function place(i){if(playable())applyMove(i);}
$("setup").addEventListener("submit",ev=>{ev.preventDefault();mode=document.querySelector('input[name="mode"]:checked').value;difficulty=$("difficulty").value;human=mode==="local"?"X":$("mark").value;format=$("format").value;const p=$("player-name").value.trim()||"Player 1";names=mode==="local"?{X:p,O:$("opponent-name").value.trim()||"Player 2"}:human==="X"?{X:p,O:"Computer"}:{X:"Computer",O:p};score={X:0,O:0,draw:0};round=1;seriesDone=false;startRound();cells[0].focus();});
$("setup").addEventListener("change",setupView);
$("daily").addEventListener("click",()=>{mode="daily";format="single";human="X";day=A.dayKey();puzzle=A.puzzleFor(day);names={X:"You",O:"Puzzle"};score={X:0,O:0,draw:0};round=1;seriesDone=false;startRound();cells[0].focus();});
$("restart").addEventListener("click",()=>{if(phase!=="finished")return;if(seriesDone){score={X:0,O:0,draw:0};round=1;seriesDone=false;}else if(mode!=="daily")round++;startRound();cells[0].focus();});
$("reset").addEventListener("click",()=>{cancel();stopConfetti();phase="idle";state=E.empty();moves=[];result=null;hintIndex=-1;score={X:0,O:0,draw:0};round=1;seriesDone=false;mode="ai";format="single";names={X:"Player 1",O:"Computer"};render("Choose your mode and start a match.");});
$("undo").addEventListener("click",()=>{if($("undo").disabled)return;let last=moves.pop();state[last.i]="";if(mode==="ai"){while(last.mark!==human&&moves.length){last=moves.pop();state[last.i]="";}}turn=last.mark;beginTurn();});
$("hint").addEventListener("click",()=>{if($("hint").disabled)return;hintIndex=bestMove(state,turn);render("Hint: try the highlighted square.");});
$("theme").addEventListener("change",()=>{prefs.theme=$("theme").value;applyPrefs();});
$("sound").addEventListener("click",()=>{prefs.sound=!prefs.sound;applyPrefs();if(prefs.sound)sound("move");});
$("clear-history").addEventListener("click",()=>{if(window.confirm("Clear all lifetime stats, XP, achievements and daily rewards on this device?")){profile=A.fresh();save("grid03-profile",profile);profileView();}});
document.addEventListener("keydown",ev=>{if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.repeat||/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)||ev.target.isContentEditable)return;if(/^[1-9]$/.test(ev.key)){ev.preventDefault();const i=Number(ev.key)-1;if(playable()){cells[i].focus();place(i);}}});
applyPrefs();setupView();profileView();render("Choose your mode and start a match.");
})();
