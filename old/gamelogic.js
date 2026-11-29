// document.getElementById("gameSize").addEventListener('change', () => updateGameSize(daGame));
// document.getElementById("winCon").addEventListener('change', () => updateWincon(daGame));
// document.getElementById("changeStartingPlayer").addEventListener('change', () => updateWincon(daGame));

document.getElementById("selector").addEventListener('change', (event) => handleSettingsChanges(daGame, event));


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
            moveCount: 0,
            currentPlayer: startingPlayer,
            gameSize: gameSize,
            winCon: winCon,
            winPlayer: null,
            gameState: GAME_STATES.WAITING
        };
    }

}

function handleSettingsChanges(currentGame, event){
    //handling gameSize, winCon, startingPlayer
    if(currentGame.gameState === GAME_STATES.WAITING){
        //for gameSize change
        if (event.target.id === 'gameSize'){
            const gameSize = Number(event.target.value);
            if (gameSize < currentGame.winCon){
                const winConSelect = document.getElementById("winCon");
                winConSelect.value = gameSize;
                // const winConOptions = winConSelect.options;
                // for (const subOptions of winConOptions) {
                //     if (subOptions.value === gameSize) {
                //         subOptions.selected = true;
                //     }
                // }
            }
            daGame = resetOrNewGame();
        } else if(event.target.id === 'winCon') {
            //for winCon change
            const winCon = Number(event.target.value);
            const result = updateWincon(currentGame, winCon);
            daGame = result.boardState;
            if (!result.valid){
                const winConSelect = document.getElementById("winCon");
                winConSelect.value = daGame.winCon;
                // const winConOptions = winConSelect.options;
                // for (const subOptions of winConOptions) {
                //     if (subOptions.value === daGame.winCon) {
                //         subOptions.selected = true;
                //     }
                // }
            }
            syncWinConUI(daGame);
            // const gameSize = currentGame.gameSize;
            // if (winCon <= gameSize){
            //     const newGame = {...currentGame};
            //     newGame.winCon = winCon;
            //     daGame = newGame;
            //     winConLimiter(daGame);
            // } else {
            //     const winConSelect = document.getElementById("winCon");
            //     const winConOptions = winConSelect.options;
            //     for (const subOptions of winConOptions) {
            //         if (subOptions.value === gameSize) {
            //             subOptions.selected = true;
            //         }
            //     }
            //     const newGame = {...currentGame};
            //     newGame.winCon = gameSize;
            //     daGame = newGame;
            //     winConLimiter(daGame);
            // }
        } else if(event.target.name === 'startingPlayer'){
            //for startingPlayer change
            // const newGame = {...currentGame};
            // newGame.currentPlayer = newStartPlayer;
            const newStartPlayer = event.target.value;
            daGame = updateStartPlayer(currentGame, newStartPlayer);
            updatePlayerTurn(daGame);
        }
    }
}

// function setStartPlayerX(currentGame){
//     if(currentGame.gameState === GAME_STATES.WAITING){
//         currentPlayer = 'X';
//         updatePlayerTurn();
//     }

// }

// function setStartPlayerO(currentGame){
//     if(currentGame.gameState === GAME_STATES.WAITING){
//         currentPlayer = 'O';
//         updatePlayerTurn();
//     }
// }


//I don't plan to create like tic tac toe battle royale
//this will do bruh
function updateStartPlayer(currentGame, newStartPlayer){
    if (currentGame.gameState === GAME_STATES.WAITING) {
        if (newStartPlayer === 'X' || newStartPlayer === 'O'){
            if (currentGame.currentPlayer === newStartPlayer) {
                return currentGame;
            }
            const newGame = {...currentGame};
            newGame.currentPlayer = newStartPlayer;
            return newGame;
        }
    }
    return currentGame;
}

// function updateGameSize(currentGame){
//     if (currentGame.gameState === GAME_STATES.WAITING){
//         resetOrNewGame();
//     }
// }

function updateWincon(currentGame, newWinCon){
    if (currentGame.gameState === GAME_STATES.WAITING){
        const gameSize = currentGame.gameSize;
        if (Number.isInteger(newWinCon)){
            const winCon = Math.min(Math.max(newWinCon, 3), gameSize); //clamp it to be between [3, gameSize]
            if (winCon === newWinCon) {
                const newGameState = {...currentGame};
                newGameState.winCon = newWinCon;
                return {valid: true, boardState: newGameState}
            } else{
                const newGameState = {...currentGame};
                newGameState.winCon = winCon;
                return {valid: false, boardState: newGameState}
            }
        }
        // if (newWinCon <= gameSize
        //     && newWinCon >= 3 //hardcoded will do for a project this size
        // ){
        //     const newGameState = {...currentGame};
        //     newGameState.winCon = newWinCon;
        //     return {status: "accepted", boardState: newGameState}
        //     } else{
        //         const newGameState = {...currentGame};
        //         newGameState.winCon = gameSize;
        //         return {status: "corrected", boardState: newGameState}
        //     }
    }
    return {valid: false, boardState: currentGame};
    // return {status: "rejected", boardState: currentGame};
}


// function changePlayer(currentGame){
//     const newGame = {...currentGame};
//     newGame.currentPlayer = (newGame.currentPlayer == 'X') ? 'O' : 'X'
// }

function updateGame(oldGameState, row, column){
    if (oldGameState.gameState === GAME_STATES.WAITING || oldGameState.gameState === GAME_STATES.RUNNING){
        if (row < oldGameState.board.length && row >= 0 &&
        column < oldGameState.board[row].length && column >= 0 &&
        oldGameState.board[row][column] === 0
    ) {
        const newGameState = structuredClone(oldGameState);
        if (newGameState.gameState === GAME_STATES.WAITING){
            newGameState.gameState = GAME_STATES.RUNNING;
        }
        newGameState.board[row][column] = newGameState.currentPlayer;
        newGameState.moveCount += 1;

        if (checkWin(newGameState, row, column)){
            newGameState.gameState = GAME_STATES.FINISHED;
            newGameState.winPlayer = newGameState.currentPlayer;
        } else if (isBoardFull(newGameState)) {
            newGameState.gameState = GAME_STATES.FINISHED;
        } else {
            newGameState.currentPlayer = (newGameState.currentPlayer == 'X') ? 'O' : 'X'
        }
        return {valid: true,
            boardState: newGameState
        }
    }
    
    }
    return {valid: false,
        boardState: oldGameState
    };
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
                } else {
                    break;
                }
            }
        }

        if (streak >= currentGame.winCon){
            return true;
        }
    }
    return false;
}

function isBoardFull(currentGame){
    return currentGame.moveCount >= currentGame.gameSize**2;
}

// //check vertical
// for (let i = 1; i < winCon; i++){
//     if(row + i >= 0 && row + i < daGame.length && daGame[row + i][column] == currentPlayerMove){
//         streak += 1;
//     }
//     else {break;}
// }
// for (let i = 1; i < winCon; i++){
//     if(row - i >= 0 && row - i < daGame.length && daGame[row - i][column] == currentPlayerMove){
//         streak += 1;
//     }
//     else {break;}
// }

// //check horizontal
// for (let i = 1; i < winCon; i++){
//     if(column + i >= 0 && column + i < daGame.length && daGame[row][column + i] == currentPlayerMove){
//         streak += 1;
//     }
//     else {break;}
// }
// for (let i = 1; i < winCon; i++){
//     if(column - i >= 0 && column - i < daGame.length && daGame[row][column + i] == currentPlayerMove){
//         streak += 1;
//     }
//     else {break;}
// }

function resetOrNewGame(){
    const startPlayer = document.querySelector('input[name="startingPlayer"]:checked').value;
    const gameSize = Number(document.getElementById("gameSize").value);
    const winCon = Number(document.getElementById("winCon").value);
    const newGame = createGame(gameSize, winCon, startPlayer);
    enableOptions(newGame);
    updatePlayerTurn(newGame);
    syncWinConUI(newGame);
    renderBoard(gameSize);
    return newGame;
}