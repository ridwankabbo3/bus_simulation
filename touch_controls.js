export class TouchControls {
  constructor(busController) {
    this.busController = busController;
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
        width: 70px;
        height: 70px;
        background: rgba(255, 255, 255, 0.5);
        border: 2px solid #fff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 30px;
        user-select: none;
        touch-action: none; /* Prevent browser scrolling/zoom */
        cursor: pointer;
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
    // Map button IDs to BusController keys
    const map = {
      'btn-left': 'ArrowLeft',
      'btn-right': 'ArrowRight',
      'btn-gas': 'ArrowUp',
      'btn-brake': 'ArrowDown'
    };

    for (const [id, key] of Object.entries(map)) {
      const btn = document.getElementById(id);

      const start = (e) => {
        if (e.cancelable) e.preventDefault();
        btn.classList.add('active');
        this.busController.setKey(key, true);
      };

      const end = (e) => {
        if (e.cancelable) e.preventDefault();
        btn.classList.remove('active');
        this.busController.setKey(key, false);
      };

      // Touch events
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end);
      btn.addEventListener('touchcancel', end);

      // Mouse events (for desktop testing)
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    }

    // Listen for keyboard to update UI feedback (optional visual sync)
    window.addEventListener('keydown', (e) => {
      for (const [id, key] of Object.entries(map)) {
        if (e.code === key || (key === 'ArrowUp' && e.code === 'KeyW') || (key === 'ArrowDown' && e.code === 'KeyS') || (key === 'ArrowLeft' && e.code === 'KeyA') || (key === 'ArrowRight' && e.code === 'KeyD')) {
          document.getElementById(id).classList.add('active');
        }
      }
    });
    window.addEventListener('keyup', (e) => {
      for (const [id, key] of Object.entries(map)) {
        if (e.code === key || (key === 'ArrowUp' && e.code === 'KeyW') || (key === 'ArrowDown' && e.code === 'KeyS') || (key === 'ArrowLeft' && e.code === 'KeyA') || (key === 'ArrowRight' && e.code === 'KeyD')) {
          document.getElementById(id).classList.remove('active');
        }
      }
    });
  }
}
