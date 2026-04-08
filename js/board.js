class Board {
    constructor(cols, rows, numTypes) {
        this.cols = cols;
        this.rows = rows;
        this.numTypes = numTypes;
        this.grid = [];
        this.tilesLeft = cols * rows;
        // The icons we'll use
        this.icons = ['🍕','🍦','🥭','🍔','🍩','🍓','🍉','🌭','🍎','🍌','🥑','🍒','🍗','🍟'];
        this.generateBoard();
    }

    generateBoard() {
        let totalTiles = this.cols * this.rows;
        if (totalTiles % 2 !== 0) {
            throw new Error("Board size must be even");
        }

        let pairs = [];
        let numPairs = totalTiles / 2;
        
        for (let i = 0; i < numPairs; i++) {
            let type = Math.floor(Math.random() * this.numTypes);
            pairs.push(type);
            pairs.push(type);
        }

        // Shuffle
        for (let i = pairs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
        }

        // Fill grid
        this.grid = [];
        let index = 0;
        for (let y = 0; y < this.rows; y++) {
            let row = [];
            for (let x = 0; x < this.cols; x++) {
                row.push(pairs[index++]);
            }
            this.grid.push(row);
        }

        // Ensure board is solvable
        if (!this.hasValidMove()) {
            this.shuffleBoard();
        }
    }

    removeTile(x, y) {
        if (this.grid[y][x] !== null) {
            this.grid[y][x] = null;
            this.tilesLeft--;
        }
    }

    getTile(x, y) {
        if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return null;
        return this.grid[y][x];
    }

    hasValidMove() {
        let pf = new PathFinder(this.grid, this.cols, this.rows);
        
        for (let y1 = 0; y1 < this.rows; y1++) {
            for (let x1 = 0; x1 < this.cols; x1++) {
                if (this.grid[y1][x1] === null) continue;
                
                for (let y2 = 0; y2 < this.rows; y2++) {
                    for (let x2 = 0; x2 < this.cols; x2++) {
                        if (x1 === x2 && y1 === y2) continue;
                        if (this.grid[y2][x2] === null) continue;
                        if (this.grid[y1][x1] !== this.grid[y2][x2]) continue;

                        let path = pf.findPath(x1, y1, x2, y2);
                        if (path !== null) {
                            return { p1: {x: x1, y: y1}, p2: {x: x2, y: y2} }; // Return the first valid move found
                        }
                    }
                }
            }
        }
        return false;
    }

    shuffleBoard() {
        let flat = [];
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                if (this.grid[y][x] !== null) {
                    flat.push(this.grid[y][x]);
                }
            }
        }

        for (let i = flat.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [flat[i], flat[j]] = [flat[j], flat[i]];
        }

        let index = 0;
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                if (this.grid[y][x] !== null) {
                    this.grid[y][x] = flat[index++];
                }
            }
        }

        // Re-check after shuffle
        if (this.tilesLeft > 0 && !this.hasValidMove()) {
            this.shuffleBoard();
        }
    }

    render(containerId, onTileClick) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        container.style.gridTemplateColumns = `repeat(${this.cols}, var(--tile-size))`;
        container.style.gridTemplateRows = `repeat(${this.rows}, var(--tile-size))`;

        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                let val = this.grid[y][x];
                let bgX = (val % 4) * 33.33; 
                let bgY = Math.floor(val / 4) * 100;

                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.id = `tile-${x}-${y}`;
                tile.dataset.x = x;
                tile.dataset.y = y;

                if (val !== null) {
                    tile.innerHTML = `<i>${this.icons[val]}</i>`;
                    tile.addEventListener('click', () => onTileClick(x, y));
                } else {
                    tile.classList.add('empty');
                }
                container.appendChild(tile);
            }
        }
    }

    updateTile(x, y, state) {
        const tile = document.getElementById(`tile-${x}-${y}`);
        if (!tile) return;
        
        if (state === 'empty') {
            tile.classList.add('empty');
            tile.classList.remove('selected', 'hinted');
        } else if (state === 'selected') {
            tile.classList.add('selected');
        } else if (state === 'normal') {
            tile.classList.remove('selected', 'hinted');
        } else if (state === 'hinted') {
            tile.classList.add('hinted');
        }
    }
}
