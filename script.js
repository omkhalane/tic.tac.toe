/* Browser controller: one state machine and one cancellable AI timer. */
(() => {
  "use strict";
  const E = TicTacToe;
  const $ = id => document.getElementById(id);
  const board = $("board"), status = $("status"), difficulty = $("difficulty");
  const hints = {easy:"A relaxed opponent for warming up.",medium:"Takes a win or blocks your immediate threat.",hard:"Tactical play with center and corner preference.",legend:"Perfect minimax play. Aim for a draw."};
  let state = E.empty(), phase = "idle", timer = null, mode = "easy", name = "Player";
  let scores = {X:0,O:0,draw:0};
  const cells = Array.from({length:9}, (_, i) => {
    const cell = document.createElement("button");
    cell.type = "button"; cell.className = "cell";
    cell.addEventListener("click", () => humanMove(i));
    board.append(cell); return cell;
  });
  function cancelTimer(){ if(timer !== null) clearTimeout(timer); timer = null; }
  function render(message){
    const result = E.outcome(state);
    cells.forEach((cell,i) => {
      const mark = state[i];
      cell.textContent = mark;
      cell.className = "cell" + (mark ? " " + mark.toLowerCase() : "") + (result?.line.includes(i) ? " winning" : "");
      cell.setAttribute("aria-label", "Row " + (Math.floor(i/3)+1) + ", column " + (i%3+1) + ": " + (mark || "empty"));
      cell.setAttribute("aria-disabled", String(phase !== "human" || !!mark));
    });
    status.textContent = message;
    $("player-display").textContent = name;
    $("mode-tag").textContent = mode[0].toUpperCase() + mode.slice(1);
    $("player-score").textContent = scores.X;
    $("computer-score").textContent = scores.O;
    $("draw-score").textContent = scores.draw;
    $("restart").disabled = phase === "idle";
    $("reset").disabled = phase === "idle";
  }
  function newRound(){cancelTimer();state=E.empty();phase="human";render(name + ", your move.");}
  function finish(){
    const result = E.outcome(state);
    if(!result) return false;
    cancelTimer(); phase="finished";scores[result.winner]++;
    render(result.winner === "draw" ? "It's a draw. Try another round!" : result.winner === "X" ? name + " wins!" : "Computer wins!");
    return true;
  }
  function humanMove(i){
    if(phase !== "human") return;
    const next=E.play(state,i,"X");if(!next)return;
    state=next;if(finish())return;
    phase="computer";render("Computer is thinking…");
    timer=setTimeout(() => {
      timer=null;if(phase!=="computer")return;
      const move=E.choose(state,mode);
      state=E.play(state,move,"O") || state;
      if(!finish()){phase="human";render(name + ", your move.");}
    },350);
  }
  difficulty.addEventListener("change",()=>{$("mode-hint").textContent=hints[difficulty.value];});
  $("setup").addEventListener("submit",event=>{
    event.preventDefault();name=$("player-name").value.trim()||"Player";mode=difficulty.value;scores={X:0,O:0,draw:0};newRound();cells[0].focus();
  });
  $("restart").addEventListener("click",()=>{if(phase!=="idle"){newRound();cells[0].focus();}});
  $("reset").addEventListener("click",()=>{
    cancelTimer();state=E.empty();phase="idle";scores={X:0,O:0,draw:0};name="Player";mode="easy";
    $("setup").reset();$("mode-hint").textContent=hints.easy;render("Start a match to play.");$("player-name").focus();
  });
  render("Start a match to play.");
})();
