function renderBoard(gameSize){
    const element = document.getElementById('board');
    element.style.gridTemplateColumns = `repeat(${gameSize}, 1fr)`;
    element.style.gridTemplateRows = `repeat(${gameSize}, 1fr)`;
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

function disableOptions(currentGame){
    if(currentGame.gameState === GAME_STATES.RUNNING || currentGame.gameState === GAME_STATES.FINISHED) {
        const fields = document.querySelectorAll('#selector fieldset');
        for (const subField of fields) {
            subField.disabled = true;
        }
    }
}

function enableOptions(currentGame){
    if(currentGame.gameState !== GAME_STATES.WAITING) {
        return
    }
    const fields = document.querySelectorAll('#selector fieldset');
    for (const subField of fields) {
        subField.disabled = false;
    }
}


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
    const square = document.getElementById(`board`)
    .querySelector(`.square[data-row="${row}"][data-column="${column}"]`);
    const textInSquare = document.createElement("span");
    textInSquare.className = "mark";
    textInSquare.textContent = currentPlayer;
    square.appendChild(textInSquare);

}

function updatePlayerTurn(currentGame){
    const currentPlayer = currentGame.currentPlayer;
    const player = document.getElementById('playerturn');
    player.textContent = `${currentPlayer}'s turn`;
}


function updateWinner(currentGame){
    const winPlayer = currentGame.winPlayer;
    const player = document.getElementById('playerturn');
    drawWinningLine(currentGame);
    player.textContent = `${winPlayer} Win!`;
}

function drawWinningLine(currentGame){
    const winSquare = [...currentGame.winSquare];
    const board = document.getElementById('board');
    // const boardPosition = board.getBoundingClientRect();
    winSquare.sort((a, b) => {
        if (a[0] - b[0] === 0) {
            return a[1] - b[1];
        }
        return a[0] - b[0];
    });
    const startPoint = winSquare[0];
    const endPoint = winSquare.at(-1);
    // const startPointSquare = board.querySelector(`.square[data-row="${startPoint[0]}"][data-column="${startPoint[1]}"]`);
    // const endPointSquare = board.querySelector(`.square[data-row="${endPoint[0]}"][data-column="${endPoint[1]}"]`);
    // function calculateMiddleforSquare(square){
    //     const squarePosition = square.getBoundingClientRect();
    //     const xMiddle = squarePosition.left + (squarePosition.width/2);
    //     const yMiddle = squarePosition.top + (squarePosition.height/2);
    //     return [
    //         xMiddle - boardPosition.left, 
    //         yMiddle - boardPosition.top
    //     ];
    // }
    // const [x1, y1] = calculateMiddleforSquare(startPointSquare);
    // const [x2, y2] = calculateMiddleforSquare(endPointSquare);

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute( "viewBox", `0 0 ${currentGame.gameSize} ${currentGame.gameSize}`);
    const winLine = document.createElementNS(svgNS, "line");
    svg.classList.add("winning-line");
    winLine.classList.add("line");
    const x1 = startPoint[1] + 0.5;
    const y1 = startPoint[0] + 0.5;
    const x2 = endPoint[1] + 0.5;
    const y2 = endPoint[0] + 0.5;
    winLine.setAttribute("x1", x1);
    winLine.setAttribute("y1", y1);
    winLine.setAttribute("x2", x2);
    winLine.setAttribute("y2", y2);
    svg.appendChild(winLine);
    board.appendChild(svg);
}

function updateDraw(){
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