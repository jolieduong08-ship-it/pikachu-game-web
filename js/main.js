class AppControl {
    constructor() {
        this.menuScreen = document.getElementById('screen-menu');
        this.gameScreen = document.getElementById('screen-game');
        this.gameInstance = null;

        this.bindEvents();
    }

    bindEvents() {
        document.getElementById('btn-easy').addEventListener('click', () => this.startGame('easy'));
        document.getElementById('btn-normal').addEventListener('click', () => this.startGame('normal'));
        document.getElementById('btn-hard').addEventListener('click', () => this.startGame('hard'));
    }

    showMenu() {
        if (this.gameInstance) {
            clearInterval(this.gameInstance.timerInterval);
            this.gameInstance.isPlaying = false;
        }
        this.gameScreen.classList.remove('active');
        this.gameScreen.classList.add('hidden');
        
        this.menuScreen.classList.remove('hidden');
        this.menuScreen.classList.add('active');
    }

    startGame(difficulty = 'easy', forceRestart = false) {
        this.menuScreen.classList.remove('active');
        this.menuScreen.classList.add('hidden');
        
        this.gameScreen.classList.remove('hidden');
        this.gameScreen.classList.add('active');

        if (!this.gameInstance) {
            this.gameInstance = new Game();
        }

        if (forceRestart) {
            // Reset logic
            this.gameInstance.score = 0;
            this.gameInstance.level = 1;
            // this.gameInstance.saveProgress();
        }
        
        this.gameInstance.setDifficulty(difficulty);
        this.gameInstance.startLevel();
    }
}

// Init when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    window.appControl = new AppControl();
});
