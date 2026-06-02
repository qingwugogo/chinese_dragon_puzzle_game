class PuzzleGame {
    constructor() {
        this.gridSize = 4;
        this.tiles = [];
        this.moves = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.board = document.getElementById('game-board');
        this.movesDisplay = document.getElementById('moves');
        this.timerDisplay = document.getElementById('timer');
        this.diffButtons = document.querySelectorAll('.diff-btn');
        this.shuffleBtn = document.getElementById('shuffle-btn');
        this.solveBtn = document.getElementById('solve-btn');
        this.winModal = document.getElementById('win-modal');
        this.finalTime = document.getElementById('final-time');
        this.finalMoves = document.getElementById('final-moves');
        this.playAgainBtn = document.getElementById('play-again');
        this.dragonImage = null;
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.selectedTile = null;
        
        this.init();
    }

    init() {
        this.diffButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.changeDifficulty(parseInt(e.target.dataset.grid)));
        });
        
        this.shuffleBtn.addEventListener('click', () => this.shuffle());
        this.solveBtn.addEventListener('click', () => this.solve());
        this.playAgainBtn.addEventListener('click', () => {
            this.winModal.classList.remove('show');
            this.shuffle();
        });
        
        this.board.addEventListener('click', (e) => {
            const tile = e.target.closest('.puzzle-piece');
            if (!tile) return;
            
            const index = parseInt(tile.dataset.index);
            
            if (tile.classList.contains('empty')) {
                if (this.selectedTile !== null) {
                    this.tryMoveToEmpty(index);
                }
            } else {
                if (this.selectedTile === null) {
                    this.selectTile(index);
                } else if (this.selectedTile === index) {
                    this.deselectTile();
                } else {
                    this.swapTiles(this.selectedTile, index);
                }
            }
        });
        
        this.loadDragonImage().then(() => {
            this.createBoard();
            this.shuffle();
        });
    }

    async loadDragonImage() {
        return new Promise((resolve) => {
            this.dragonImage = new Image();
            this.dragonImage.onload = () => {
                const originalImg = document.getElementById('original-img');
                if (originalImg) {
                    originalImg.src = 'images/7c8f499dd1f47d4dfb5fd54764225336.jpg';
                }
                resolve();
            };
            this.dragonImage.onerror = () => {
                this.dragonImage = null;
                resolve();
            };
            this.dragonImage.src = 'images/7c8f499dd1f47d4dfb5fd54764225336.jpg';
        });
    }

    getGridDimensions(gridSize) {
        if (gridSize === 4) return { rows: 2, cols: 2 };
        if (gridSize === 6) return { rows: 2, cols: 3 };
        if (gridSize === 9) return { rows: 3, cols: 3 };
        if (gridSize === 12) return { rows: 3, cols: 4 };
        return { rows: 3, cols: 3 };
    }

    changeDifficulty(gridSize) {
        this.gridSize = gridSize;
        this.diffButtons.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        this.resetTimer();
        this.moves = 0;
        this.updateMoves();
        this.createBoard();
        this.shuffle();
    }

    createBoard() {
        const { rows, cols } = this.getGridDimensions(this.gridSize);
        const boardSize = Math.min(500, window.innerWidth - 40);
        const tileSize = (boardSize - 3 * (cols - 1) - 20) / cols;
        
        this.board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        this.board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
        this.board.style.width = `${boardSize}px`;
        this.board.style.height = `${boardSize * rows / cols}px`;
        
        this.tiles = [];
        this.board.innerHTML = '';
        
        for (let i = 0; i < this.gridSize; i++) {
            const tile = document.createElement('div');
            tile.className = 'puzzle-piece';
            tile.style.width = `${tileSize}px`;
            tile.style.height = `${tileSize}px`;
            tile.dataset.index = i;
            
            if (i === this.gridSize - 1) {
                tile.classList.add('empty');
            } else {
                const canvas = document.createElement('canvas');
                canvas.width = tileSize;
                canvas.height = tileSize;
                tile.appendChild(canvas);
            }
            
            this.board.appendChild(tile);
            this.tiles.push(i);
        }
        
        this.renderBoard();
    }

    renderBoard() {
        const pieces = this.board.querySelectorAll('.puzzle-piece');
        const { rows, cols } = this.getGridDimensions(this.gridSize);
        const tileSize = pieces[0]?.offsetWidth || 100;
        
        pieces.forEach((piece, index) => {
            const tileValue = this.tiles[index];
            
            if (tileValue === this.gridSize - 1) {
                piece.classList.add('empty');
                piece.style.background = 'rgba(255, 255, 255, 0.05)';
                piece.style.border = '2px dashed rgba(255, 255, 255, 0.2)';
                piece.innerHTML = '';
                piece.classList.remove('selected');
            } else {
                piece.classList.remove('empty');
                piece.style.background = '';
                piece.style.border = '';
                
                if (this.selectedTile === index) {
                    piece.classList.add('selected');
                } else {
                    piece.classList.remove('selected');
                }
                
                let canvas = piece.querySelector('canvas');
                if (!canvas) {
                    canvas = document.createElement('canvas');
                    canvas.width = tileSize;
                    canvas.height = tileSize;
                    piece.appendChild(canvas);
                }
                
                const ctx = canvas.getContext('2d');
                
                if (this.dragonImage) {
                    const sourceX = (tileValue % cols) * (this.dragonImage.width / cols);
                    const sourceY = Math.floor(tileValue / cols) * (this.dragonImage.height / rows);
                    const sourceWidth = this.dragonImage.width / cols;
                    const sourceHeight = this.dragonImage.height / rows;
                    
                    ctx.drawImage(
                        this.dragonImage,
                        sourceX, sourceY, sourceWidth, sourceHeight,
                        0, 0, tileSize, tileSize
                    );
                } else {
                    const colors = ['#ffd700', '#ffb700', '#ffc107', '#ffeb3b', '#ffd54f', '#ffca28', '#ffb300', '#ff8f00', '#ff6f00', '#e65100', '#bf360c', '#8d4004'];
                    ctx.fillStyle = colors[tileValue % colors.length];
                    ctx.fillRect(0, 0, tileSize, tileSize);
                    ctx.strokeStyle = '#cc9900';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(0, 0, tileSize, tileSize);
                    
                    ctx.fillStyle = '#1a1a2e';
                    ctx.font = `${tileSize * 0.4}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(tileValue + 1, tileSize / 2, tileSize / 2);
                }
            }
        });
    }

    shuffle() {
        this.resetTimer();
        this.moves = 0;
        this.updateMoves();
        
        do {
            this.tiles = [...Array(this.gridSize).keys()];
            for (let i = this.tiles.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.tiles[i], this.tiles[j]] = [this.tiles[j], this.tiles[i]];
            }
        } while (!this.isSolvable() || this.isWon());
        
        this.renderBoard();
        this.startTimer();
    }

    isSolvable() {
        let inversions = 0;
        const tilesWithoutEmpty = this.tiles.filter(t => t !== this.gridSize - 1);
        
        for (let i = 0; i < tilesWithoutEmpty.length; i++) {
            for (let j = i + 1; j < tilesWithoutEmpty.length; j++) {
                if (tilesWithoutEmpty[i] > tilesWithoutEmpty[j]) {
                    inversions++;
                }
            }
        }
        
        const { rows } = this.getGridDimensions(this.gridSize);
        
        if (rows % 2 === 1) {
            return inversions % 2 === 0;
        } else {
            const emptyRow = Math.floor(this.tiles.indexOf(this.gridSize - 1) / (this.gridSize / rows));
            const emptyRowFromBottom = rows - emptyRow;
            return (inversions + emptyRowFromBottom) % 2 === 1;
        }
    }

    selectTile(index) {
        this.selectedTile = index;
        this.renderBoard();
    }

    deselectTile() {
        this.selectedTile = null;
        this.renderBoard();
    }

    tryMoveToEmpty(targetIndex) {
        const { rows, cols } = this.getGridDimensions(this.gridSize);
        
        const selectedRow = Math.floor(this.selectedTile / cols);
        const selectedCol = this.selectedTile % cols;
        const targetRow = Math.floor(targetIndex / cols);
        const targetCol = targetIndex % cols;
        
        const isAdjacent = 
            (Math.abs(selectedRow - targetRow) === 1 && selectedCol === targetCol) ||
            (Math.abs(selectedCol - targetCol) === 1 && selectedRow === targetRow);
        
        if (isAdjacent) {
            [this.tiles[this.selectedTile], this.tiles[targetIndex]] = [this.tiles[targetIndex], this.tiles[this.selectedTile]];
            this.moves++;
            this.updateMoves();
            this.deselectTile();
            
            if (this.isWon()) {
                this.win();
            }
        }
    }

    swapTiles(fromIndex, toIndex) {
        [this.tiles[fromIndex], this.tiles[toIndex]] = [this.tiles[toIndex], this.tiles[fromIndex]];
        this.moves++;
        this.updateMoves();
        this.deselectTile();
        
        if (this.isWon()) {
            this.win();
        }
    }

    moveTile(index) {
        const emptyIndex = this.tiles.indexOf(this.gridSize - 1);
        const { rows, cols } = this.getGridDimensions(this.gridSize);
        
        const tileRow = Math.floor(index / cols);
        const tileCol = index % cols;
        const emptyRow = Math.floor(emptyIndex / cols);
        const emptyCol = emptyIndex % cols;
        
        const isAdjacent = 
            (Math.abs(tileRow - emptyRow) === 1 && tileCol === emptyCol) ||
            (Math.abs(tileCol - emptyCol) === 1 && tileRow === emptyRow);
        
        if (isAdjacent) {
            [this.tiles[index], this.tiles[emptyIndex]] = [this.tiles[emptyIndex], this.tiles[index]];
            this.moves++;
            this.updateMoves();
            this.renderBoard();
            
            if (this.isWon()) {
                this.win();
            }
        }
    }

    isWon() {
        for (let i = 0; i < this.gridSize - 1; i++) {
            if (this.tiles[i] !== i) return false;
        }
        return this.tiles[this.gridSize - 1] === this.gridSize - 1;
    }

    win() {
        this.stopTimer();
        this.finalTime.textContent = this.timerDisplay.textContent;
        this.finalMoves.textContent = this.moves;
        this.winModal.classList.add('show');
    }

    solve() {
        this.stopTimer();
        this.tiles = [...Array(this.gridSize).keys()];
        this.moves = 0;
        this.updateMoves();
        this.timer = 0;
        this.updateTimer();
        this.renderBoard();
    }

    startTimer() {
        this.stopTimer();
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    resetTimer() {
        this.stopTimer();
        this.timer = 0;
        this.updateTimer();
    }

    updateTimer() {
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        this.timerDisplay.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    updateMoves() {
        this.movesDisplay.textContent = this.moves;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PuzzleGame();
});