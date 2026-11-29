document.getElementById("selector").addEventListener('change', (event) => handleSettingsChanges(daGame, event));
document.getElementById("resetButton").addEventListener('click', resetButton);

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
        return;}
    }
}

function handleSettingsChanges(currentGame, event){
    //handling gameSize, winCon, startingPlayer
    if(currentGame.gameState !== GAME_STATES.WAITING){
        return
    }
    //for gameSize change
    if (event.target.id === 'gameSize'){
        const gameSize = Number(event.target.value);
        if (gameSize < currentGame.winCon){
            const winConSelect = document.getElementById("winCon");
            winConSelect.value = gameSize;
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
        }
        syncWinConUI(daGame);
    } else if(event.target.name === 'startingPlayer'){
        //for startingPlayer change
        const newStartPlayer = event.target.value;
        daGame = updateStartPlayer(currentGame, newStartPlayer);
        updatePlayerTurn(daGame);
    
    }
}

function resetButton(){
    daGame = resetOrNewGame();
    syncStartingPlayerUI(daGame);
}

let daGame = resetOrNewGame();