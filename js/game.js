class Game {
    constructor() {
        this.level = 1;
        this.score = 0;
        this.combo = 1;
        this.comboTimeout = null;
        this.maxTime = 300; // seconds
        this.timeLeft = this.maxTime;
        this.timerInterval = null;
        
        this.hints = 3;
        this.shuffles = 3;
        
        this.board = null;
        this.selectedTile = null; // {x, y}
        this.isPlaying = false;
        this.isPaused = false;
        
        this.cols = 8;
        this.rows = 6;
        this.numTypes = 6;
        
        this.pathLayer = document.getElementById('path-layer');
        this.boardContainer = document.getElementById('board');
        this.timerBar = document.getElementById('timer-bar');
        
        this.difficulty = 'easy';
        this.baseTime = 300;

        this.bindEvents();
        this.loadProgress();
    }

    loadProgress() {
        const savedLevel = localStorage.getItem('pika_level');
        if (savedLevel) {
            this.level = parseInt(savedLevel);
        }
    }

    setDifficulty(diff) {
        this.difficulty = diff;
        if (diff === 'easy') {
            this.cols = 8; this.rows = 6; this.numTypes = 6; this.baseTime = 300;
        } else if (diff === 'normal') {
            this.cols = 10; this.rows = 8; this.numTypes = 8; this.baseTime = 200;
        } else if (diff === 'hard') {
            this.cols = 14; this.rows = 10; this.numTypes = 14; this.baseTime = 150;
        }
    }

    saveProgress() {
        localStorage.setItem('pika_level', this.level);
    }

    bindEvents() {
        document.getElementById('btn-pause').addEventListener('click', () => this.pauseEngine());
        document.getElementById('btn-hint').addEventListener('click', () => this.useHint());
        document.getElementById('btn-shuffle').addEventListener('click', () => this.useShuffle());
    }

    startLevel() {
        this.isPlaying = true;
        this.isPaused = false;
        this.selectedTile = null;
        this.hints = 3;
        this.shuffles = 3;
        this.combo = 1;
        
        // Setup board
        this.board = new Board(this.cols, this.rows, this.numTypes);
        this.updateHUD();
        this.resizeBoard();
        this.board.render('board', (x, y) => this.handleTileClick(x, y));
        
        // Reset and start timer
        this.maxTime = Math.max(30, this.baseTime - (this.level * 10)); // Time decreases per level
        this.timeLeft = this.maxTime;
        this.startTimer();
        
        // Setup resizing on window change
        setTimeout(() => this.resizeBoard(), 100);
        window.addEventListener('resize', () => this.resizeBoard());
    }

    resizeBoard() {
        if (!this.isPlaying) return;
        
        // Get dimensions from parent container and hud
        const gameContainer = document.getElementById('game-container');
        const hud = document.getElementById('hud');
        
        let maxWidth = gameContainer.clientWidth - 20; // 20px safe padding
        let maxHeight = gameContainer.clientHeight - hud.clientHeight - 20;
        
        let gap = 8; // Match CSS --tile-gap
        let maxTileW = (maxWidth - (this.cols - 1) * gap) / this.cols;
        let maxTileH = (maxHeight - (this.rows - 1) * gap) / this.rows;
        
        let optimalSize = Math.max(30, Math.min(85, maxTileW, maxTileH));
        
        // Update CSS variables globally
        document.documentElement.style.setProperty('--tile-size', `${optimalSize}px`);
        
        // Also scale the emoji font down slightly based on tile size
        const fontSize = optimalSize * 0.55; // Emoji scale factor
        document.documentElement.style.setProperty('--emoji-size', `${fontSize}px`);

        // Realign SVG path layer
        this.resizePathLayer();
    }

    resizePathLayer() {
        let boardRect = this.boardContainer.getBoundingClientRect();
        this.pathLayer.setAttribute('width', boardRect.width);
        this.pathLayer.setAttribute('height', boardRect.height);
        this.pathLayer.style.left = `50%`;
        this.pathLayer.style.top = `50%`;
    }

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            if (!this.isPaused && this.isPlaying) {
                this.timeLeft -= 1;
                this.timerBar.style.width = `${(this.timeLeft / this.maxTime) * 100}%`;
                
                // Color change logic
                if (this.timeLeft / this.maxTime < 0.2) {
                    this.timerBar.style.background = 'linear-gradient(to right, #ff416c, #ff4b2b)';
                } else if (this.timeLeft / this.maxTime < 0.5) {
                    this.timerBar.style.background = 'linear-gradient(to right, #f7b733, #fc4a1a)';
                } else {
                    this.timerBar.style.background = 'linear-gradient(to right, #00b09b, #96c93d)';
                }

                if (this.timeLeft <= 0) {
                    this.gameOver(false);
                }
            }
        }, 1000);
    }

    pauseEngine() {
        if (!this.isPlaying) return;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.showModal('PAUSED', 'Take a breath...', ['RESUME', 'RESTART', 'MAIN MENU']);
        } else {
            this.hideModal();
        }
    }

    handleTileClick(x, y) {
        if (!this.isPlaying || this.isPaused) return;

        let tileVal = this.board.getTile(x, y);
        if (tileVal === null) return;

        // Play tap sound
        this.playSound('tap');

        if (!this.selectedTile) {
            // Select first tile
            this.selectedTile = {x, y};
            this.board.updateTile(x, y, 'selected');
        } else {
            // If same tile clicked, deselect
            if (this.selectedTile.x === x && this.selectedTile.y === y) {
                this.board.updateTile(x, y, 'normal');
                this.selectedTile = null;
                return;
            }

            // Two different tiles selected, evaluate match
            let pf = new PathFinder(this.board.grid, this.cols, this.rows);
            let path = pf.findPath(this.selectedTile.x, this.selectedTile.y, x, y);

            if (path) {
                // Match!
                this.drawPath(path);
                this.playSound('match');
                
                let t1 = this.selectedTile;
                let t2 = {x, y};
                
                // Set temporarily to selected for animation
                this.board.updateTile(t2.x, t2.y, 'selected');
                
                setTimeout(() => {
                    this.board.removeTile(t1.x, t1.y);
                    this.board.removeTile(t2.x, t2.y);
                    this.board.updateTile(t1.x, t1.y, 'empty');
                    this.board.updateTile(t2.x, t2.y, 'empty');
                    this.clearPath();
                    
                    // Score & Combo
                    this.score += 10 * this.combo;
                    this.combo++;
                    this.updateHUD();
                    
                    clearTimeout(this.comboTimeout);
                    this.comboTimeout = setTimeout(() => {
                        this.combo = 1;
                        this.updateHUD();
                    }, 4000);

                    // Check win
                    if (this.board.tilesLeft === 0) {
                        this.levelUp();
                    } else if (!this.board.hasValidMove()) {
                        this.autoShuffleBlock();
                    }
                }, 300); // Wait for line drawing

            } else {
                // No match
                this.playSound('error');
                this.board.updateTile(this.selectedTile.x, this.selectedTile.y, 'normal');
                
                // Select the new one or deselect both? Let's just deselect both.
                this.board.updateTile(x, y, 'normal');
                this.combo = 1;
                this.updateHUD();
            }
            this.selectedTile = null;
        }
    }

    autoShuffleBlock() {
        if (this.board.tilesLeft > 0) {
            // Give a tiny delay for user feedback
            setTimeout(() => {
                alert("No more moves! Auto-shuffling...");
                this.board.shuffleBoard();
                this.board.render('board', (x, y) => this.handleTileClick(x, y));
            }, 500);
        }
    }

    useHint() {
        if (this.hints <= 0 || !this.isPlaying || this.isPaused) return;
        let move = this.board.hasValidMove();
        if (move) {
            this.hints--;
            this.updateHUD();
            this.board.updateTile(move.p1.x, move.p1.y, 'hinted');
            this.board.updateTile(move.p2.x, move.p2.y, 'hinted');
            setTimeout(() => {
                // Remove hint visual if not already clicked
                if (this.board.getTile(move.p1.x, move.p1.y) !== null) this.board.updateTile(move.p1.x, move.p1.y, 'normal');
                if (this.board.getTile(move.p2.x, move.p2.y) !== null) this.board.updateTile(move.p2.x, move.p2.y, 'normal');
            }, 2000);
        }
    }

    useShuffle() {
        if (this.shuffles <= 0 || !this.isPlaying || this.isPaused) return;
        this.shuffles--;
        this.board.shuffleBoard();
        this.board.render('board', (x, y) => this.handleTileClick(x, y));
        this.updateHUD();
    }

    levelUp() {
        this.playSound('victory');
        this.isPlaying = false;
        clearInterval(this.timerInterval);
        
        this.level++;
        this.saveProgress();
        
        this.showModal('LEVEL CLEARED', `Awesome! Prepare for Level ${this.level}`, ['NEXT LEVEL', 'MAIN MENU']);
    }

    gameOver(isVictory) {
        this.isPlaying = false;
        clearInterval(this.timerInterval);
        
        if (!isVictory) {
            this.playSound('gameover');
            this.showModal('TIME\'S UP!', `Final Score: ${this.score}`, ['RESTART', 'MAIN MENU']);
        }
    }

    updateHUD() {
        document.getElementById('level-val').innerText = this.level;
        document.getElementById('score-val').innerText = this.score;
        document.getElementById('combo-val').innerText = `${this.combo}x`;
        document.getElementById('combo-val').style.color = this.combo > 1 ? 'var(--primary)' : 'var(--text-dark)';
        
        document.getElementById('hint-count').innerText = this.hints;
        document.getElementById('shuffle-count').innerText = this.shuffles;
    }

    // --- Visuals & Audio ---

    drawPath(pathArr) {
        this.pathLayer.innerHTML = '';
        if (!pathArr || pathArr.length < 2) return;

        let tileStyle = getComputedStyle(document.body);
        let tileSize = parseInt(tileStyle.getPropertyValue('--tile-size')) || 60;
        let gap = parseInt(tileStyle.getPropertyValue('--tile-gap')) || 4;
        
        let pathLine = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        let pointsStr = '';

        for (let pt of pathArr) {
            // Coordinate of center of tile
            let px = pt.x * (tileSize + gap) + (tileSize / 2);
            let py = pt.y * (tileSize + gap) + (tileSize / 2);
            pointsStr += `${px},${py} `;
        }
        
        pathLine.setAttribute('points', pointsStr.trim());
        pathLine.classList.add('path-line');
        this.pathLayer.appendChild(pathLine);

        // trigger animation
        setTimeout(() => { pathLine.style.opacity = 1; }, 10);
    }

    clearPath() {
        this.pathLayer.innerHTML = '';
    }

    playSound(type) {
        // Since we don't have audio files, we synthesize simple beeps using Web Audio API
        try {
            if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            let osc = this.audioCtx.createOscillator();
            let gainNode = this.audioCtx.createGain();
            osc.connect(gainNode);
            gainNode.connect(this.audioCtx.destination);
            
            if (type === 'tap') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(400, this.audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(600, this.audioCtx.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
                osc.start(); osc.stop(this.audioCtx.currentTime + 0.1);
            } else if (type === 'match') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(600, this.audioCtx.currentTime);
                osc.frequency.setValueAtTime(800, this.audioCtx.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.3);
                osc.start(); osc.stop(this.audioCtx.currentTime + 0.3);
            } else if (type === 'error') {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(150, this.audioCtx.currentTime);
                gainNode.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.2);
                osc.start(); osc.stop(this.audioCtx.currentTime + 0.2);
            }
        } catch (e) {
            // Audio not supported or failed
        }
    }

    // --- Overlay / Modal Control ---
    showModal(title, desc, buttonLabels) {
        const overlay = document.getElementById('overlay');
        document.getElementById('modal-title').innerText = title;
        document.getElementById('modal-desc').innerText = desc;
        
        let actions = {
            'RESUME': () => this.pauseEngine(),
            'RESTART': () => { this.hideModal(); window.appControl.startGame(this.difficulty, true); },
            'MAIN MENU': () => { this.hideModal(); window.appControl.showMenu(); },
            'NEXT LEVEL': () => { this.hideModal(); this.startLevel(); }
        };

        const buttonsContainer = document.querySelector('.modal-buttons');
        buttonsContainer.innerHTML = '';
        
        buttonLabels.forEach(label => {
            let btn = document.createElement('button');
            btn.className = label === 'MAIN MENU' ? 'btn text-btn' : 'btn primary-btn';
            btn.innerText = label;
            btn.addEventListener('click', actions[label]);
            buttonsContainer.appendChild(btn);
        });

        overlay.classList.remove('hidden');
    }

    hideModal() {
        document.getElementById('overlay').classList.add('hidden');
    }
}
