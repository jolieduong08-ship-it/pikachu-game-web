/**
 * Pathfinding logic for Onet Connect.
 * Max 2 turns (3 straight lines).
 */

class PathFinder {
    constructor(board, cols, rows) {
        this.board = board;
        this.cols = cols;
        this.rows = rows;
    }

    // Check if tile is empty or matches our target
    isWalkable(x, y, tx, ty) {
        if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return false;
        if (x === tx && y === ty) return true; // Target is walkable
        return this.board[y][x] === null; // Only empty cells are walkable
    }

    /**
     * Check if a clear straight line exists between (x1, y1) and (x2, y2).
     * Only works if x1===x2 or y1===y2.
     */
    checkLine(x1, y1, x2, y2) {
        if (x1 !== x2 && y1 !== y2) return false;
        
        if (x1 === x2) {
            let startY = Math.min(y1, y2);
            let endY = Math.max(y1, y2);
            for (let y = startY + 1; y < endY; y++) {
                if (this.board[y][x1] !== null) return false;
            }
        } else {
            let startX = Math.min(x1, x2);
            let endX = Math.max(x1, x2);
            for (let x = startX + 1; x < endX; x++) {
                if (this.board[y1][x] !== null) return false;
            }
        }
        return true;
    }

    /**
     * Main pathfinding function. Returns the array of points [A, pt1, pt2, B] or null.
     */
    findPath(x1, y1, x2, y2) {
        // Validation check
        if (x1 === x2 && y1 === y2) return null;
        if (this.board[y1][x1] !== this.board[y2][x2]) return null;

        let points = [];

        // 0 Turn (Straight line)
        if (this.checkLine(x1, y1, x2, y2)) {
            return [{x: x1, y: y1}, {x: x2, y: y2}];
        }

        // 1 Turn
        // Corner 1: (x1, y2)
        if (this.isWalkable(x1, y2, x2, y2) && this.checkLine(x1, y1, x1, y2) && this.checkLine(x1, y2, x2, y2)) {
            return [{x: x1, y: y1}, {x: x1, y: y2}, {x: x2, y: y2}];
        }
        // Corner 2: (x2, y1)
        if (this.isWalkable(x2, y1, x2, y2) && this.checkLine(x1, y1, x2, y1) && this.checkLine(x2, y1, x2, y2)) {
            return [{x: x1, y: y1}, {x: x2, y: y1}, {x: x2, y: y2}];
        }

        // 2 Turns (U-shape / Z-shape)
        // Search horizontally from (x1, y1) and (x2, y2)
        for (let x = -1; x <= this.cols; x++) {
            // Out of bounds margin is considered walkable (-1 and cols) for routing outside the board
            let p1Walkable = (x === -1 || x === this.cols) ? true : this.isWalkable(x, y1, x2, y2) && this.checkLine(x1, y1, x, y1);
            let p2Walkable = (x === -1 || x === this.cols) ? true : this.isWalkable(x, y2, x2, y2) && this.checkLine(x2, y2, x, y2);
            
            if (p1Walkable && p2Walkable) {
                // Check vertical connection between these two horizontal extensions
                let validConn = true;
                if (x === -1 || x === this.cols) {
                    validConn = true; // Outside bounds is always clear
                } else {
                    validConn = this.checkLine(x, y1, x, y2);
                }

                // Verify that the whole segment is empty
                if (validConn) {
                    // Check if path from x1 to x is completely empty, and x2 to x is completely empty.
                    let startX1 = Math.min(x1, x); let endX1 = Math.max(x1, x);
                    let startX2 = Math.min(x2, x); let endX2 = Math.max(x2, x);
                    let path1Free = true; let path2Free = true;
                    
                    if(x >= 0 && x < this.cols) {
                        for(let i = startX1 + 1; i < endX1; i++) if(this.board[y1][i] !== null) path1Free = false;
                        for(let i = startX2 + 1; i < endX2; i++) if(this.board[y2][i] !== null) path2Free = false;
                    }
                    
                    // Also verify the vertical line
                    let vertFree = true;
                    let startY = Math.min(y1, y2); let endY = Math.max(y1, y2);
                    if(x >= 0 && x < this.cols) {
                        for(let i = startY; i <= endY; i++) {
                            if (i !== y1 && i !== y2 && this.board[i][x] !== null) vertFree = false;
                        }
                    }

                    if (path1Free && path2Free && vertFree) {
                        return [
                            {x: x1, y: y1},
                            {x: x, y: y1},
                            {x: x, y: y2},
                            {x: x2, y: y2}
                        ];
                    }
                }
            }
        }

        // Search vertically from (x1, y1) and (x2, y2)
        for (let y = -1; y <= this.rows; y++) {
            let p1Walkable = (y === -1 || y === this.rows) ? true : this.isWalkable(x1, y, x2, y2) && this.checkLine(x1, y1, x1, y);
            let p2Walkable = (y === -1 || y === this.rows) ? true : this.isWalkable(x2, y, x2, y2) && this.checkLine(x2, y2, x2, y);
            
            if (p1Walkable && p2Walkable) {
                let validConn = true;
                if (y === -1 || y === this.rows) {
                    validConn = true;
                } else {
                    validConn = this.checkLine(x1, y, x2, y);
                }

                if (validConn) {
                    let startY1 = Math.min(y1, y); let endY1 = Math.max(y1, y);
                    let startY2 = Math.min(y2, y); let endY2 = Math.max(y2, y);
                    let path1Free = true; let path2Free = true;
                    
                    if(y >= 0 && y < this.rows) {
                        for(let i = startY1 + 1; i < endY1; i++) if(this.board[i][x1] !== null) path1Free = false;
                        for(let i = startY2 + 1; i < endY2; i++) if(this.board[i][x2] !== null) path2Free = false;
                    }
                    
                    let horizFree = true;
                    let startX = Math.min(x1, x2); let endX = Math.max(x1, x2);
                    if(y >= 0 && y < this.rows) {
                        for(let i = startX; i <= endX; i++) {
                            if (i !== x1 && i !== x2 && this.board[y][i] !== null) horizFree = false;
                        }
                    }

                    if (path1Free && path2Free && horizFree) {
                        return [
                            {x: x1, y: y1},
                            {x: x1, y: y},
                            {x: x2, y: y},
                            {x: x2, y: y2}
                        ];
                    }
                }
            }
        }

        return null;
    }
}
