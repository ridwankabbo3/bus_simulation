export class GameManager {
    constructor() {
        this.score = 0;
        this.targetScore = 5;
        this.timeLeft = 180; // 3 Minutes Challenge
        this.gameState = 'PLAYING'; // PLAYING, WON, LOST

        this.createUI();
    }

    createUI() {
        const div = document.createElement('div');
        div.id = 'game-ui';
        div.style.position = 'absolute';
        div.style.top = '20px';
        div.style.left = '50%';
        div.style.transform = 'translateX(-50%)';
        div.style.color = 'white';
        div.style.fontFamily = 'monospace';
        div.style.fontSize = '24px';
        div.style.textAlign = 'center';
        div.style.textShadow = '2px 2px 0 #000';
        div.style.pointerEvents = 'none';

        div.innerHTML = `
            <div>TIME: <span id="ui-time">60</span>s</div>
            <div>COINS: <span id="ui-score">0</span> / ${this.targetScore}</div>
            <div id="ui-message" style="font-size: 32px; color: yellow; margin-top: 10px;"></div>
        `;
        document.body.appendChild(div);

        this.uiTime = document.getElementById('ui-time');
        this.uiScore = document.getElementById('ui-score');
        this.uiMessage = document.getElementById('ui-message');
    }

    update(dt) {
        if (this.gameState !== 'PLAYING') return;

        this.timeLeft -= dt;
        if (this.timeLeft <= 0) {
            this.timeLeft = 0;
            this.endGame(false);
        }

        this.uiTime.innerText = Math.ceil(this.timeLeft);
    }

    addScore() {
        if (this.gameState !== 'PLAYING') return;

        this.score++;
        this.uiScore.innerText = this.score;

        if (this.score >= this.targetScore) {
            this.endGame(true);
        }
    }

    endGame(win) {
        this.gameState = win ? 'WON' : 'LOST';
        if (win) {
            this.uiMessage.innerText = "YOU WON!";
            this.uiMessage.style.color = "#00ff00";
        } else {
            this.uiMessage.innerText = "GAME OVER";
            this.uiMessage.style.color = "#ff0000";
        }
    }
}
