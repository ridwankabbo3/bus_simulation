export class TouchControls {
    constructor() {
        this.createUI();
        this.bindEvents();
    }

    createUI() {
        const style = document.createElement('style');
        style.textContent = `
      .controls {
        position: absolute;
        bottom: 20px;
        width: 100%;
        display: flex;
        justify-content: space-between;
        padding: 0 20px;
        box-sizing: border-box;
        pointer-events: none; /* Let clicks pass through empty space */
      }
      .btn-group {
        display: flex;
        gap: 10px;
        pointer-events: auto;
      }
      .btn {
        width: 60px;
        height: 60px;
        background: rgba(255, 255, 255, 0.5);
        border: 2px solid #fff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        user-select: none;
        touch-action: manipulation;
      }
      .btn:active, .btn.active {
        background: rgba(255, 255, 255, 0.8);
        transform: scale(0.95);
      }
    `;
        document.head.appendChild(style);

        this.container = document.createElement('div');
        this.container.className = 'controls';
        this.container.innerHTML = `
      <div class="btn-group">
        <div class="btn" id="btn-left">←</div>
        <div class="btn" id="btn-right">→</div>
      </div>
      <div class="btn-group">
        <div class="btn" id="btn-brake">↓</div>
        <div class="btn" id="btn-gas">↑</div>
      </div>
    `;
        document.body.appendChild(this.container);
    }

    bindEvents() {
        const map = {
            'btn-left': ['ArrowLeft', 'KeyA'],
            'btn-right': ['ArrowRight', 'KeyD'],
            'btn-gas': ['ArrowUp', 'KeyW'],
            'btn-brake': ['ArrowDown', 'KeyS']
        };

        // Touch Events
        for (const [id, keys] of Object.entries(map)) {
            const btn = document.getElementById(id);
            const primaryKey = keys[0]; // Use Arrow keys for dispatch

            const start = (e) => {
                if (e.cancelable) e.preventDefault();
                btn.classList.add('active');
                window.dispatchEvent(new KeyboardEvent('keydown', { code: primaryKey }));
            };

            const end = (e) => {
                if (e.cancelable) e.preventDefault();
                btn.classList.remove('active');
                window.dispatchEvent(new KeyboardEvent('keyup', { code: primaryKey }));
            };

            btn.addEventListener('touchstart', start, { passive: false });
            btn.addEventListener('touchend', end);
            btn.addEventListener('mousedown', start);
            btn.addEventListener('mouseup', end);
            btn.addEventListener('mouseleave', end);
        }

        // Keyboard Visual Feedback
        window.addEventListener('keydown', (e) => {
            for (const [id, keys] of Object.entries(map)) {
                if (keys.includes(e.code)) {
                    document.getElementById(id).classList.add('active');
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            for (const [id, keys] of Object.entries(map)) {
                if (keys.includes(e.code)) {
                    document.getElementById(id).classList.remove('active');
                }
            }
        });
    }
}
