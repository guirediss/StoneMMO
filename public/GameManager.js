class GameManager {
  constructor() {
    this.playerId = null;
    this.localPlayer = null;
    this.players = {};
    this.gameConfig = null;

    this.socketManager = new SocketManager();
    this.animationManager = new AnimationManager();
    this.inputHandler = null;
    this.renderer = null;

    this.isRunning = false;
  }

  async init() {
    await this.animationManager.loadSprites();

    this.renderer = new Renderer('gameCanvas', {
      WIDTH: 1000,
      HEIGHT: 600,
      PLAYER_SIZE: 30
    });

    this.inputHandler = new InputHandler(
      () => this.handleMovement(),
      () => this.handleAttack(),
      (data) => this.handleChat(data)
    );

    this.setupSocketCallbacks();
    this.socketManager.connect();

    this.isRunning = true;
    this.gameLoop();
  }

  setupSocketCallbacks() {
    this.socketManager.onPlayerInit = (data) => {
      this.playerId = data.playerId;
      this.gameConfig = data.gameConfig;
      this.localPlayer = new Player(
        data.player.id,
        data.player.name,
        data.player.x,
        data.player.y,
        data.player.color
      );
      this.players[this.playerId] = this.localPlayer;

      document.getElementById('playerId').textContent = this.playerId;
      document.getElementById('playerName').value = this.localPlayer.name;
      document.getElementById('playerCount').textContent = Object.keys(this.players).length;

      console.log('✓ Player initialized:', this.playerId);
    };

    this.socketManager.onPlayersUpdate = (data) => {
      data.players.forEach(playerData => {
        if (!this.players[playerData.id]) {
          const player = new Player(
            playerData.id,
            playerData.name,
            playerData.x,
            playerData.y,
            playerData.color
          );
          this.players[playerData.id] = player;
        }
      });
      document.getElementById('playerCount').textContent = Object.keys(this.players).length;
    };

    this.socketManager.onPlayerJoined = (data) => {
      const player = new Player(
        data.player.id,
        data.player.name,
        data.player.x,
        data.player.y,
        data.player.color
      );
      this.players[data.player.id] = player;
      document.getElementById('playerCount').textContent = Object.keys(this.players).length;
      this.addChatMessage('System', `${player.name} joined the game!`);
      console.log('✓ Player joined:', data.player.id);
    };

    this.socketManager.onPlayerPositionUpdate = (data) => {
      if (this.players[data.playerId]) {
        this.players[data.playerId].setPosition(data.x, data.y);
        this.players[data.playerId].setVelocity(data.vx, data.vy);
      }
    };

    this.socketManager.onPlayerLeft = (data) => {
      if (this.players[data.playerId]) {
        const playerName = this.players[data.playerId].name;
        delete this.players[data.playerId];
        document.getElementById('playerCount').textContent = Object.keys(this.players).length;
        this.addChatMessage('System', `${playerName} left the game.`);
        console.log('✓ Player left:', data.playerId);
      }
    };

    this.socketManager.onChatMessage = (data) => {
      this.addChatMessage(data.playerName, data.text, data.playerColor);
    };

    this.socketManager.onPlayerNameChanged = (data) => {
      if (this.players[data.playerId]) {
        this.players[data.playerId].name = data.name;
        console.log(`✓ Player ${data.playerId} changed name to: ${data.name}`);
      }
    };

    this.socketManager.onPlayerAttack = (data) => {
      if (this.players[data.playerId]) {
        this.players[data.playerId].setAnimationState('attack');
      }
    };
  }

  handleMovement() {
    if (!this.localPlayer || !this.socketManager.isConnected()) return;

    const { vx, vy } = this.inputHandler.getMovementInput();
    if ((vx !== 0 || vy !== 0) && this.inputHandler.canSendMovement()) {
      this.socketManager.emitPlayerMove(vx, vy);
    } else if ((vx === 0 && vy === 0) && this.inputHandler.canSendMovement()) {
      this.socketManager.emitPlayerMove(0, 0);
    }
  }

  handleAttack() {
    if (!this.localPlayer || !this.socketManager.isConnected()) return;
    this.localPlayer.setAnimationState('attack');
    this.socketManager.emitPlayerAttack(this.localPlayer.x, this.localPlayer.y);
  }

  handleChat(data) {
    if (data.type === 'message') {
      this.socketManager.emitChatMessage(data.text);
    } else if (data.type === 'changeName') {
      this.socketManager.emitChangeName(data.name);
      this.localPlayer.name = data.name;
    }
  }

  addChatMessage(playerName, text, color = '#667eea') {
    const chatMessages = document.getElementById('chatMessages');
    const messageElement = document.createElement('div');
    messageElement.className = 'chat-message';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'chat-message-player';
    nameSpan.style.color = color;
    nameSpan.textContent = `[${playerName}]`;

    const textSpan = document.createElement('span');
    textSpan.className = 'chat-message-text';
    textSpan.textContent = text;

    messageElement.appendChild(nameSpan);
    messageElement.appendChild(textSpan);
    chatMessages.appendChild(messageElement);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    while (chatMessages.children.length > 50) {
      chatMessages.removeChild(chatMessages.firstChild);
    }
  }

  gameLoop() {
    if (!this.isRunning) return;

    this.handleMovement();
    this.renderer.render(
      Object.values(this.players),
      this.localPlayer,
      this.animationManager
    );

    requestAnimationFrame(() => this.gameLoop());
  }

  stop() {
    this.isRunning = false;
  }
}

let gameManager;
document.addEventListener('DOMContentLoaded', async () => {
  gameManager = new GameManager();
  await gameManager.init();
});
