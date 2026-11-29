const GAME_STATES = {
    WAITING: "waiting",
    RUNNING: "running",
    FINISHED: "finished"
};

function createGame(gameSize, winCon, startingPlayer){
    if (winCon <= gameSize){
        let newBoard = [];
        for (let i = 0; i < gameSize; i++){
            newBoard[i] = [];
            for (let j = 0; j < gameSize; j++){
                newBoard[i].push(0);
            }
        }
        return {board: newBoard,
            moveCount: 0, //the game can result in a draw while the board is full. max is gameSize^2
            currentPlayer: startingPlayer,
            gameSize: gameSize,
            winCon: winCon,
            winPlayer: null,
            winSquare: [],
            gameState: GAME_STATES.WAITING
        };
    }

}


//I don't plan to create like tic tac toe battle royale
//this will do bruh
function updateStartPlayer(currentGame, newStartPlayer){
    if (currentGame.gameState !== GAME_STATES.WAITING) {
        return currentGame;
    }
    if (!(newStartPlayer === 'X' || newStartPlayer === 'O')){
        return currentGame;
    }
    if (currentGame.currentPlayer === newStartPlayer) {
        return currentGame;
    }
    const newGame = {...currentGame};
    newGame.currentPlayer = newStartPlayer;
    return newGame;
}

function updateWincon(currentGame, newWinCon){
    if (currentGame.gameState != GAME_STATES.WAITING){
        return {valid: false, boardState: currentGame};
    }
    if (!Number.isInteger(newWinCon)){
        return {valid: false, boardState: currentGame};
    }
    const newGameState = {...currentGame};
    const gameSize = currentGame.gameSize;
    const winCon = Math.min(Math.max(newWinCon, 3), gameSize); //clamp it to be between [3, gameSize]
    newGameState.winCon = winCon;
    return {valid: winCon === newWinCon, boardState: newGameState};
}


function updateGame(oldGameState, row, column){
    if (!(oldGameState.gameState === GAME_STATES.WAITING || oldGameState.gameState === GAME_STATES.RUNNING)){
        return {valid: false, boardState: oldGameState};
    }
    if (!Number.isInteger(row) || !Number.isInteger(column)){
        return {valid: false, boardState: oldGameState};
    }
    if (row >= oldGameState.board.length || row < 0 ||
    column >= oldGameState.board[row].length || column < 0 ||
    oldGameState.board[row][column] !== 0) {
        return {valid: false, boardState: oldGameState};
    }
    const newGameState = structuredClone(oldGameState);
    if (newGameState.gameState === GAME_STATES.WAITING){
        newGameState.gameState = GAME_STATES.RUNNING;
    }
    newGameState.board[row][column] = newGameState.currentPlayer;
    newGameState.moveCount += 1;
    const checkWinResult = checkWin(newGameState, row, column);
    if (checkWinResult.win === true){
        newGameState.gameState = GAME_STATES.FINISHED;
        newGameState.winPlayer = newGameState.currentPlayer;
        newGameState.winSquare = checkWinResult.squares;
    } else if (isBoardFull(newGameState)) {
        newGameState.gameState = GAME_STATES.FINISHED;
    } else {
        newGameState.currentPlayer = (newGameState.currentPlayer === 'X') ? 'O' : 'X'
    }
    return {valid: true, boardState: newGameState};
}


function checkWin(currentGame, row, column){
    const currentPlayerMove = currentGame.board[row][column];
    const directions = [
        [1, 0], //vertical
        [0, 1], //horizontal
        [1, 1], // 159 numpad notation
        [1, -1] // 357 numpad notation
    ];

    //for loop 4 directions
    for(const[deltaRow, deltaColumn] of directions){
        let streak = 1;
        let winSquare = [];
        winSquare.push([row, column]);

        //for loop both ways (+, - signs)
        for(const sign of [1, -1]){
            for (let i = 1; i < currentGame.winCon; i++){
                const modifiedRow = row + deltaRow * i * sign;
                const modifiedColumn = column + deltaColumn * i * sign;

                if (
                    modifiedRow >= 0 && modifiedRow < currentGame.board.length &&
                    modifiedColumn >= 0 && modifiedColumn < currentGame.board[modifiedRow].length &&
                    currentGame.board[modifiedRow][modifiedColumn] === currentPlayerMove
                ) {
                    streak++;
                    winSquare.push([modifiedRow, modifiedColumn]);
                } else {
                    break;
                }
            }
        }

        if (streak >= currentGame.winCon){
            return {win: true, squares: winSquare};
        }
    }
    return {win: false, squares: []};
}

function isBoardFull(currentGame){
    //i can compress it into one line in updateGame(), but i feel like doing it this way lol
    return currentGame.moveCount >= currentGame.gameSize**2;
}