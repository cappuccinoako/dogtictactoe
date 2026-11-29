document.getElementById("resetButton").addEventListener('click', resetButton);

function renderBoard(gameSize){
    const element = document.getElementById('board');
    element.style.gridTemplateColumns = `repeat(${gameSize}, 1fr)`;
    element.innerHTML = ''; // Clear the board before creating a new grid
    for (let row = 0; row < gameSize; row++) {
        for (let column = 0; column < gameSize; column++) {
            // Create grid cells
            const square = document.createElement("div");
            square.className = "square";
            square.setAttribute('data-row', row);
            square.setAttribute('data-column', column);
            square.addEventListener('click', boardClickHandler);
            square.textContent = '';
            element.appendChild(square);
        }
    }
}

function boardClickHandler(){
    const row = Number(this.dataset.row)
    const column = Number(this.dataset.column)
    //there will be case where naughty user will modify the this.innerHTML
    if((daGame.gameState === GAME_STATES.WAITING || daGame.gameState === GAME_STATES.RUNNING)){
        const moveResult = updateGame(daGame, row, column);
        if (moveResult.valid === true) {
            daGame = moveResult.boardState;
            handlingUIWhenGameUpdate(daGame, row, column);
        } else {
        // console.log('not empty! or not running!');
        return;}
    }

    console.log(`Clicked on cell at row ${row}, column ${column} and evenlistener`);
    // console.log(currentPlayer);
    // boardUpdater(this)
    // changePlayer()
    // updatePlayerTurn()
}

function disableOptions(currentGame){
    if(currentGame.gameState === GAME_STATES.RUNNING) {
        const fields = document.querySelectorAll('#selector fieldset');
        for (const subField of fields) {
            subField.disabled = true;
        }
    }
}

function enableOptions(currentGame){
    if(currentGame.gameState === GAME_STATES.WAITING) {
        const fields = document.querySelectorAll('#selector fieldset');
        for (const subField of fields) {
            subField.disabled = false;
        }
    }
}

// function disableChangeStartingPlayer(currentGame){
//     if (currentGame.gameState === GAME_STATES.RUNNING){
//         const changeStartPlayerField = document.getElementById('changeStartingPlayer');
//         changeStartPlayerField.disabled = true;
//     }
// }

// function disableChangeGameOptions(currentGame){
//     if (currentGame.gameState === GAME_STATES.RUNNING){
//         const changeGameOptions = document.getElementById('gameOptions');
//         changeGameOptions.disabled = true;
//     }
// }

// function enableChangeStartingPlayer(currentGame){
//     if (currentGame.gameState === GAME_STATES.WAITING){
//         const changeStartPlayerField = document.getElementById('changeStartingPlayer');
//         changeStartPlayerField.disabled = false;
//     }
// }

// function enableChangeGameOptions(currentGame){
//     if (currentGame.gameState === GAME_STATES.WAITING){
//         const changeGameOptions = document.getElementById('gameOptions');
//         changeGameOptions.disabled = false;
//     }
// }

function syncStartingPlayerUI(currentGame){
    //reset the DOM to currentPlayer
    //only modify HTML
    const pStartX = document.getElementById("pStartX");
    const pStartO = document.getElementById("pStartO");
    if (currentGame.currentPlayer === 'X'){
        pStartX.checked = true;
        pStartO.checked = false;
    } else if (currentGame.currentPlayer === 'O') {
        pStartX.checked = false;
        pStartO.checked = true;
    }
}

function boardUpdater(currentGame, row, column){
    const currentPlayer = currentGame.board[row][column]
    const element = document.getElementById(`board`)
    .querySelector(`.square[data-row="${row}"][data-column="${column}"]`);
    element.textContent = currentPlayer;
}

function updatePlayerTurn(currentGame){
    const currentPlayer = currentGame.currentPlayer;
    const player = document.getElementById('playerturn');
    player.textContent = `${currentPlayer}'s turn`;
}

// function updateWincon(currentGame){
//     const winConSelect = document.getElementById("winCon");
//     winConSelect.value = currentGame.winCon;
// }

function updateWinner(currentGame){
    const currentPlayer = currentGame.currentPlayer;
    const player = document.getElementById('playerturn');
    player.textContent = `${currentPlayer} Win!`;
}

function updateDraw(currentGame){
    const player = document.getElementById('playerturn');
    player.textContent = `boohoo you both suck`;
}

function syncWinConUI(currentGame){
    const winConSelect = document.getElementById("winCon");
    //select the wincon in UI
    winConSelect.value = currentGame.winCon;
    const winConOptions = winConSelect.options;
    //greyed out winCon >= gameSize
    for (const option of winConOptions) {
        if (Number(option.value) <= currentGame.gameSize) {
            option.disabled = false;
        } else {
            option.disabled = true;
        }
    }
}

// function winConLimiter(currentGame){
//     const gameSize = currentGame.gameSize;
//     const winConSelect = document.getElementById("winCon");
//     const winConOptions = winConSelect.options;
//     for (const option of winConOptions) {
//         if (Number(option.value) <= gameSize) {
//             option.disabled = false;
//         } else {
//             option.disabled = true;
//         }
//     }
// }

function handlingUIWhenGameUpdate(currentGame, row, column){
    //modify the UI when game is updated
    disableOptions(currentGame);
    boardUpdater(currentGame, row, column);
    if (currentGame.gameState === GAME_STATES.FINISHED){
        if (currentGame.winPlayer === null){
            updateDraw(currentGame);
        } else {
            updateWinner(currentGame);
        }
    } else {
        updatePlayerTurn(currentGame);
    }
}

function resetButton(){
    daGame = resetOrNewGame();
    syncStartingPlayerUI(daGame);
}

let daGame = resetOrNewGame();