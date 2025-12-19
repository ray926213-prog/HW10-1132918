const boardElement = document.getElementById("board");
const statusText = document.getElementById("status");
const countText = document.getElementById("count");
const restartBtn = document.getElementById("restartBtn");
const undoBtn = document.getElementById("undoBtn");

const SIZE = 8;
const EMPTY = 0, BLACK = 1, WHITE = 2;

let board = [];
let currentPlayer = BLACK;
let history = [];

const directions = [
  [-1,-1],[-1,0],[-1,1],
  [0,-1],[0,1],
  [1,-1],[1,0],[1,1]
];

// 初始化棋盤
function initBoard() {
  board = Array.from({length: SIZE}, () => Array(SIZE).fill(EMPTY));
  board[3][3] = WHITE; board[3][4] = BLACK;
  board[4][3] = BLACK; board[4][4] = WHITE;

  currentPlayer = BLACK;
  history = [];
  statusText.textContent = "玩家回合（黑棋）";
  drawBoard();
}

// 畫棋盤
function drawBoard() {
  boardElement.innerHTML = "";
  const moves = currentPlayer === BLACK ? getValidMoves(BLACK) : [];
  let blackCount = 0, whiteCount = 0;

  for (let r=0;r<SIZE;r++){
    for (let c=0;c<SIZE;c++){
      const cell = document.createElement("div");
      cell.className = "cell";
      if(currentPlayer===BLACK) cell.onclick = () => playerMove(r,c);

      if(board[r][c]!==EMPTY){
        const piece = document.createElement("div");
        piece.className = "piece "+(board[r][c]===BLACK?"black":"white");
        cell.appendChild(piece);
        if(board[r][c]===BLACK) blackCount++;
        else whiteCount++;
      } else if(moves.some(m=>m[0]===r && m[1]===c)){
        const hint = document.createElement("div");
        hint.className = "legal";
        cell.appendChild(hint);
      }

      boardElement.appendChild(cell);
    }
  }

  countText.textContent = `黑子：${blackCount} | 白子：${whiteCount}`;
}

// 玩家下棋
function playerMove(r,c){
  if(currentPlayer!==BLACK) return;
  if(!isValidMove(r,c,BLACK)) return;

  makeMove(r,c,BLACK);
  currentPlayer = WHITE;
  statusText.textContent = "電腦回合（白棋）";

  setTimeout(computerMove, 1000); // 電腦延遲 1 秒下棋
}

// 電腦下棋
function computerMove(){
  const moves = getValidMoves(WHITE);
  if(!moves.length){
    currentPlayer = BLACK;
    statusText.textContent = "玩家回合（黑棋）";
    drawBoard();
    return;
  }

  const level = document.getElementById("aiLevel").value;
  const move = level==="basic"? moves[Math.floor(Math.random()*moves.length)]
    : bestMoveAdvanced(moves);

  makeMove(move[0],move[1],WHITE);
  currentPlayer = BLACK;
  statusText.textContent = "玩家回合（黑棋）";
}

// 進階棋力
function bestMoveAdvanced(moves){
  const corners=[[0,0],[0,7],[7,0],[7,7]];
  for (let m of moves) if(corners.some(c=>c[0]===m[0]&&c[1]===m[1])) return m;
  return moves.reduce((best,m)=>getFlips(m[0],m[1],WHITE).length>
    getFlips(best[0],best[1],WHITE).length?m:best);
}

// 下棋
function makeMove(r, c, player){
  history.push({
    board: board.map(row=>row.slice()),
    player: currentPlayer
  });

  const flips = getFlips(r, c, player);
  board[r][c] = player;
  drawBoard();

  flips.forEach((pos,i) => {
    setTimeout(() => {
      const index = pos[0]*SIZE + pos[1];
      const pieceDiv = boardElement.children[index].firstChild;
      if(pieceDiv){
        pieceDiv.classList.add("flip");
        setTimeout(() => {
          board[pos[0]][pos[1]] = player;
          drawBoard();
        }, 300);
      }
    }, i * 150);
  });

  setTimeout(checkGameOver, flips.length * 150 + 300);
}

// 判斷合法
function isValidMove(r,c,player){
  return getFlips(r,c,player).length>0;
}

function getValidMoves(player){
  const moves=[];
  for(let r=0;r<SIZE;r++){
    for(let c=0;c<SIZE;c++){
      if(isValidMove(r,c,player)) moves.push([r,c]);
    }
  }
  return moves;
}

function getFlips(r,c,player){
  if(board[r][c]!==EMPTY) return [];
  const opp = player===BLACK?WHITE:BLACK;
  let flips=[];
  for(let [dr,dc] of directions){
    let x=r+dr, y=c+dc, temp=[];
    while(x>=0 && x<SIZE && y>=0 && y<SIZE && board[x][y]===opp){
      temp.push([x,y]);
      x+=dr; y+=dc;
    }
    if(temp.length && board[x]?.[y]===player) flips=flips.concat(temp);
  }
  return flips;
}

// 勝負判定（不累計勝場，只顯示勝負訊息）
function checkGameOver(){
  if(getValidMoves(BLACK).length || getValidMoves(WHITE).length) return;

  let black=0, white=0;
  board.flat().forEach(v=>{
    if(v===BLACK) black++;
    else if(v===WHITE) white++;
  });

  let msg="";
  if(black>white) msg="🎉 玩家勝利！";
  else if(white>black) msg="🤖 電腦勝利！";
  else msg="🤝 平手！";

  statusText.textContent = msg;
}

// 重新一局
restartBtn.onclick=initBoard;

// 悔棋（保持玩家回合）
undoBtn.onclick = () => {
  if(!history.length) return;

  let last = history.pop();
  while(last && last.player === WHITE && history.length){
    last = history.pop();
  }

  if(!last) return;

  board = last.board.map(row=>row.slice());
  currentPlayer = BLACK;
  drawBoard();
  statusText.textContent = "玩家回合（黑棋）";
};

// 初始化
initBoard();





