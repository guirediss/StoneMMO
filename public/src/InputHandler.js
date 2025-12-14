/**
 * InputHandler - handles all player input (keyboard, mouse, touch)
 */
class InputHandler {
  constructor(onMovement, onAttack, onChat) {
    this.keys = {};
    this.lastMoveTime = 0;
    this.moveInterval = 50; // milliseconds between move updates
    this.lastAttackTime = 0;
    this.attackCooldown = 600; // milliseconds between attacks

    // Callbacks
    this.onMovement = onMovement;
    this.onAttack = onAttack;
    this.onChat = onChat;

    this.setupListeners();
  }

  setupListeners() {
    // Keyboard input
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // UI buttons
    const attackBtn = document.getElementById('attackBtn');
    if (attackBtn) {
      attackBtn.addEventListener('click', () => this.performAttack());
    }

    const setNameBtn = document.getElementById('setNameBtn');
    if (setNameBtn) {
      setNameBtn.addEventListener('click', () => {
        const nameInput = document.getElementById('playerName');
        const newName = nameInput.value.trim();
        if (newName) {
          this.onChat({ type: 'changeName', name: newName });
        }
      });
    }

    const playerNameInput = document.getElementById('playerName');
    if (playerNameInput) {
      playerNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          document.getElementById('setNameBtn').click();
        }
      });
    }
  }

  handleKeyDown(e) {
    this.keys[e.key.toLowerCase()] = true;

    // Handle SPACE for attack
    if (e.key === ' ' || e.code === 'Space') {
      this.performAttack();
      e.preventDefault();
    }

    // Handle Enter for chat
    if (e.key === 'Enter') {
      const chatInput = document.getElementById('chatInput');
      if (document.activeElement === chatInput) {
        this.sendChatMessage();
        e.preventDefault();
      }
    }
  }

  handleKeyUp(e) {
    this.keys[e.key.toLowerCase()] = false;
  }

  performAttack() {
    const now = Date.now();
    if (now - this.lastAttackTime < this.attackCooldown) {
      return;
    }

    this.lastAttackTime = now;
    this.onAttack();
  }

  sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (message) {
      this.onChat({ type: 'message', text: message });
      chatInput.value = '';
    }
  }

  getMovementInput() {
    let vx = 0;
    let vy = 0;
    const speed = 5;

    if (this.keys['w'] || this.keys['arrowup']) vy -= speed;
    if (this.keys['s'] || this.keys['arrowdown']) vy += speed;
    if (this.keys['a'] || this.keys['arrowleft']) vx -= speed;
    if (this.keys['d'] || this.keys['arrowright']) vx += speed;

    return { vx, vy };
  }

  canSendMovement() {
    const now = Date.now();
    if (now - this.lastMoveTime > this.moveInterval) {
      this.lastMoveTime = now;
      return true;
    }
    return false;
  }
}
