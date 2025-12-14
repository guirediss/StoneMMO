const game = {
  playerId: null,
  playerName: 'Player',
  players: {},
  localPlayer: null,
  gameConfig: {},
  
  // Input handling
  keys: {},
  
  // Canvas
  canvas: null,
  ctx: null,
  
  socket: null,
  
  lastMoveTime: 0,
  moveInterval: 50, // milliseconds between move updates
  animationFrame: 6,
  animationSpeed: 0.1,
  
  playerAnimationStates: {},
  lastAttackTime: 0,
  attackCooldown: 600 // milliseconds between attacks
};

function init() {
  game.canvas = document.getElementById('gameCanvas');
  game.ctx = game.canvas.getContext('2d');
  
  loadGameSprites().then(() => {
    game.socket = io();
    setupSocketEvents();
    setupKeyboardInput();
    setupUIEvents();
    gameLoop();
  });
}

async function loadGameSprites() {
  await spriteLoader.loadSprite('swordsman_idle', 'src/sprites/Swordsman_lvl1_Idle_without_shadow.png');
  await spriteLoader.loadSprite('swordsman_attack', 'src/sprites/Swordsman_lvl1_attack_without_shadow.png');
  spriteLoader.createAnimation('swordsman_idle', 'swordsman_idle', 64, 64, 4, 5);
  spriteLoader.createAnimation('swordsman_attack', 'swordsman_attack', 64, 64, 8, 12);
}

function setupSocketEvents() {
  game.socket.on('playerInit', (data) => {
    game.playerId = data.playerId;
    game.gameConfig = data.gameConfig;
    game.localPlayer = data.player;
    game.players[game.playerId] = game.localPlayer;
    
    document.getElementById('playerId').textContent = game.playerId;
    document.getElementById('playerName').value = game.localPlayer.name;
  });

  game.socket.on('playersUpdate', (data) => {
    data.players.forEach(player => {
      game.players[player.id] = player;
    });
    
    updatePlayerCount();
  });

  game.socket.on('playerJoined', (data) => {
    game.players[data.player.id] = data.player;
    updatePlayerCount();
    addChatMessage('System', `${data.player.name} joined the game!`);
    console.log('Player joined:', data.player.id);
  });

  game.socket.on('playerPositionUpdate', (data) => {
    if (game.players[data.playerId]) {
      game.players[data.playerId].x = data.x;
      game.players[data.playerId].y = data.y;
      game.players[data.playerId].vx = data.vx;
      game.players[data.playerId].vy = data.vy;
    }
  });

  game.socket.on('playerLeft', (data) => {
    if (game.players[data.playerId]) {
      const playerName = game.players[data.playerId].name;
      delete game.players[data.playerId];
      updatePlayerCount();
      addChatMessage('System', `${playerName} left the game.`);
    }
  });

  game.socket.on('chatMessageBroadcast', (data) => {
    addChatMessage(data.playerName, data.text, data.playerColor);
  });

  game.socket.on('playerNameChanged', (data) => {
    if (game.players[data.playerId]) {
      game.players[data.playerId].name = data.name;
      console.log(`Player ${data.playerId} changed name to: ${data.name}`);
    }
  });

  game.socket.on('playerAttack', (data) => {
    if (game.players[data.playerId]) {
      if (!game.playerAnimationStates[data.playerId]) {
        game.playerAnimationStates[data.playerId] = {
          state: 'idle',
          lastStateChange: Date.now()
        };
      }
      game.playerAnimationStates[data.playerId].state = 'attack';
      game.playerAnimationStates[data.playerId].lastStateChange = Date.now();
    }
  });

  game.socket.on('connect', () => {
    console.log('Connected to server');
  });

  game.socket.on('disconnect', () => {
    console.log('Disconnected from server');
    addChatMessage('System', 'Connection lost. Trying to reconnect...');
  });

  game.socket.on('connect_error', (error) => {
    console.error('Connection error:', error);
  });
}

function setupKeyboardInput() {
  document.addEventListener('keydown', (e) => {
    game.keys[e.key.toLowerCase()] = true;
    if (e.key === ' ' || e.code === 'Space') {
      performAttack();
      e.preventDefault();
    }

    if (e.key === 'Enter') {
      const chatInput = document.getElementById('chatInput');
      if (document.activeElement === chatInput) {
        sendChatMessage();
        e.preventDefault();
      }
    }
  });

  document.addEventListener('keyup', (e) => {
    game.keys[e.key.toLowerCase()] = false;
  });
}

function setupUIEvents() {
  document.getElementById('setNameBtn').addEventListener('click', () => {
    const nameInput = document.getElementById('playerName');
    const newName = nameInput.value.trim();
    
    if (newName && game.socket) {
      game.socket.emit('changeName', { name: newName });
      game.playerName = newName;
    }
  });

  document.getElementById('playerName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('setNameBtn').click();
    }
  });

  document.getElementById('attackBtn').addEventListener('click', () => {
    performAttack();
  });

  document.getElementById('attackBtn').addEventListener('click', () => {
    performAttack();
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      performAttack();
      e.preventDefault();
    }
  });
}

function handleMovement() {
  if (!game.localPlayer || !game.socket) return;

  const keys = game.keys;
  let vx = 0;
  let vy = 0;
  const speed = game.gameConfig.PLAYER_SPEED || 5;

  if (keys['w'] || keys['arrowup']) vy -= speed;
  if (keys['s'] || keys['arrowdown']) vy += speed;
  if (keys['a'] || keys['arrowleft']) vx -= speed;
  if (keys['d'] || keys['arrowright']) vx += speed;

  const now = Date.now();
  if ((vx !== 0 || vy !== 0) && now - game.lastMoveTime > game.moveInterval) {
    game.socket.emit('playerMove', {
      vx: vx,
      vy: vy
    });
    game.lastMoveTime = now;
  }
}

function performAttack() {
  if (!game.localPlayer || !game.socket) return;

  const now = Date.now();
  if (now - game.lastAttackTime < game.attackCooldown) {
    return;
  }

  game.lastAttackTime = now;

  if (!game.playerAnimationStates[game.playerId]) {
    game.playerAnimationStates[game.playerId] = {
      state: 'idle',
      lastStateChange: Date.now()
    };
  }

  const playerState = game.playerAnimationStates[game.playerId];
  playerState.state = 'attack';
  playerState.lastStateChange = Date.now();
  
  game.socket.emit('playerAttack', {
    playerId: game.playerId,
    x: game.localPlayer.x,
    y: game.localPlayer.y
  });
}

function sendChatMessage() {
  const chatInput = document.getElementById('chatInput');
  const message = chatInput.value.trim();

  if (message && game.socket) {
    game.socket.emit('chatMessage', {
      text: message
    });
    chatInput.value = '';
  }
}

function addChatMessage(playerName, text, color = '#667eea') {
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

function updatePlayerCount() {
  document.getElementById('playerCount').textContent = Object.keys(game.players).length;
}

function render() {
  if (!game.ctx || !game.gameConfig.WIDTH) return;

  const { ctx, canvas, players, gameConfig } = game;
  const { WIDTH, HEIGHT, PLAYER_SIZE } = gameConfig;

  ctx.fillStyle = '#2a2a3e';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawGrid();

  Object.values(players).forEach(player => {
    drawPlayer(player);
  });

  if (game.localPlayer) {
    drawPlayer(game.localPlayer, true);
  }
}

function drawGrid() {
  const { ctx, gameConfig } = game;
  const { WIDTH, HEIGHT } = gameConfig;
  const gridSize = 50;

  ctx.strokeStyle = 'rgba(102, 126, 234, 0.1)';
  ctx.lineWidth = 0.5;

  for (let x = 0; x < WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y < HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }
}

function drawPlayer(player, isLocalPlayer = false) {
  const { ctx, gameConfig } = game;
  const { PLAYER_SIZE } = gameConfig;

  const spriteSize = 64;
  const spriteX = player.x - spriteSize / 2;
  const spriteY = player.y - spriteSize / 2;


  if (game.playerAnimationStates[player.id]) {
    const playerState = game.playerAnimationStates[player.id];
    const timeSinceStateChange = Date.now() - playerState.lastStateChange;
      let animationName = 'swordsman_idle';

    if (playerState.state === 'attack' && timeSinceStateChange < 670) {
      animationName = 'swordsman_attack';
    } else if (playerState.state === 'attack') {
      playerState.state = 'idle';
      animationName = 'swordsman_idle';
    } else {
      animationName = 'swordsman_idle';
    }
  }

  const hasSprite = spriteLoader.drawAnimatedSprite(ctx, animationName, spriteX, spriteY, spriteSize, spriteSize);
  if (!hasSprite) {
    ctx.fillStyle = player.color;
    ctx.fillRect(
      player.x - PLAYER_SIZE / 2,
      player.y - PLAYER_SIZE / 2,
      PLAYER_SIZE,
      PLAYER_SIZE
    );
  }

  ctx.strokeStyle = isLocalPlayer ? '#00ff00' : '#fff';
  ctx.lineWidth = isLocalPlayer ? 3 : 2;
  ctx.strokeRect(
    player.x - PLAYER_SIZE / 2,
    player.y - PLAYER_SIZE / 2,
    PLAYER_SIZE,
    PLAYER_SIZE
  );
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(player.name, player.x, player.y - PLAYER_SIZE / 2 - 10);

  if (player.vx !== 0 || player.vy !== 0) {
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(
      player.x + player.vx * 3,
      player.y + player.vy * 3
    );
    ctx.stroke();
  }
}

function gameLoop() {
  handleMovement();
  render();
  requestAnimationFrame(gameLoop);
}

document.addEventListener('DOMContentLoaded', init);
