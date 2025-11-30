// Game configuration and state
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
  
  // Socket
  socket: null,
  
  // Animation
  lastMoveTime: 0,
  moveInterval: 50, // milliseconds between move updates
  animationFrame: 6,
  animationSpeed: 0.1,
  
  // Player animation state
  playerAnimationStates: {} // Track animation state per player
};

// Initialize the game
function init() {
  console.log('Initializing game...');
  
  // Setup canvas
  game.canvas = document.getElementById('gameCanvas');
  game.ctx = game.canvas.getContext('2d');
  
  // Load sprites
  loadGameSprites().then(() => {
    // Setup Socket.IO connection
    game.socket = io();
    setupSocketEvents();
    
    // Setup keyboard input
    setupKeyboardInput();
    
    // Setup UI events
    setupUIEvents();
    
    // Start game loop
    gameLoop();
    
    console.log('Game initialized!');
  });
}

// Load all game sprites
async function loadGameSprites() {
  console.log('Loading sprites...');
  
  // Load sprite sheet - idle sprite
  await spriteLoader.loadSprite('swordsman', 'src/sprites/Swordsman_lvl1_Idle_without_shadow.png');
  
  // Setup animations for swordsman
  // Idle animation: standing still (slower blink - 2 fps)
  spriteLoader.createAnimation('swordsman_idle', 'swordsman', 64, 64, 4, 5);
  
  console.log('✓ Sprites ready');
}

// Socket.IO event handlers
function setupSocketEvents() {
  // Player initialization
  game.socket.on('playerInit', (data) => {
    game.playerId = data.playerId;
    game.gameConfig = data.gameConfig;
    game.localPlayer = data.player;
    game.players[game.playerId] = game.localPlayer;
    
    document.getElementById('playerId').textContent = game.playerId;
    document.getElementById('playerName').value = game.localPlayer.name;
    
    console.log('Player initialized:', game.playerId);
  });

  // Receive all existing players
  game.socket.on('playersUpdate', (data) => {
    data.players.forEach(player => {
      game.players[player.id] = player;
    });
    
    updatePlayerCount();
    console.log('Players updated:', Object.keys(game.players).length);
  });

  // New player joined
  game.socket.on('playerJoined', (data) => {
    game.players[data.player.id] = data.player;
    updatePlayerCount();
    addChatMessage('System', `${data.player.name} joined the game!`);
    console.log('Player joined:', data.player.id);
  });

  // Player position update
  game.socket.on('playerPositionUpdate', (data) => {
    if (game.players[data.playerId]) {
      game.players[data.playerId].x = data.x;
      game.players[data.playerId].y = data.y;
      game.players[data.playerId].vx = data.vx;
      game.players[data.playerId].vy = data.vy;
    }
  });

  // Player left
  game.socket.on('playerLeft', (data) => {
    if (game.players[data.playerId]) {
      const playerName = game.players[data.playerId].name;
      delete game.players[data.playerId];
      updatePlayerCount();
      addChatMessage('System', `${playerName} left the game.`);
      console.log('Player left:', data.playerId);
    }
  });

  // Chat message received
  game.socket.on('chatMessageBroadcast', (data) => {
    addChatMessage(data.playerName, data.text, data.playerColor);
  });

  // Player name changed
  game.socket.on('playerNameChanged', (data) => {
    if (game.players[data.playerId]) {
      game.players[data.playerId].name = data.name;
      console.log(`Player ${data.playerId} changed name to: ${data.name}`);
    }
  });

  // Connection events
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

// Keyboard input setup
function setupKeyboardInput() {
  document.addEventListener('keydown', (e) => {
    game.keys[e.key.toLowerCase()] = true;
    
    // Handle Enter for chat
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

// UI events setup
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

  // Attack button
  document.getElementById('attackBtn').addEventListener('click', () => {
    performAttack();
  });

  // Attack with spacebar
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      performAttack();
      e.preventDefault();
    }
  });
}

// Handle movement input
function handleMovement() {
  if (!game.localPlayer || !game.socket) return;

  const keys = game.keys;
  let vx = 0;
  let vy = 0;
  const speed = game.gameConfig.PLAYER_SPEED || 5;

  // Check directional keys
  if (keys['w'] || keys['arrowup']) vy -= speed;
  if (keys['s'] || keys['arrowdown']) vy += speed;
  if (keys['a'] || keys['arrowleft']) vx -= speed;
  if (keys['d'] || keys['arrowright']) vx += speed;

  // Only send movement if there's actual movement and enough time has passed
  const now = Date.now();
  if ((vx !== 0 || vy !== 0) && now - game.lastMoveTime > game.moveInterval) {
    game.socket.emit('playerMove', {
      vx: vx,
      vy: vy
    });
    game.lastMoveTime = now;
  }
}

// Perform attack action
function performAttack() {
  if (!game.localPlayer) return;

  // Set player state to attacking
  if (game.playerAnimationStates[game.playerId]) {
    const playerState = game.playerAnimationStates[game.playerId];
    if (playerState.state !== 'attack') {
      playerState.state = 'attack';
      playerState.lastStateChange = Date.now();
      
      // Emit attack event to server
      if (game.socket) {
        game.socket.emit('playerAttack', {
          playerId: game.playerId,
          x: game.localPlayer.x,
          y: game.localPlayer.y
        });
      }
      
      console.log('⚔️ Attack!');
      addChatMessage('System', `${game.localPlayer.name} used attack!`, '#ff6b6b');
    }
  }
}

// Send chat message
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

// Add message to chat display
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

  // Auto-scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // Keep only last 50 messages
  while (chatMessages.children.length > 50) {
    chatMessages.removeChild(chatMessages.firstChild);
  }
}

// Update player count display
function updatePlayerCount() {
  document.getElementById('playerCount').textContent = Object.keys(game.players).length;
}

// Render the game
function render() {
  if (!game.ctx || !game.gameConfig.WIDTH) return;

  const { ctx, canvas, players, gameConfig } = game;
  const { WIDTH, HEIGHT, PLAYER_SIZE } = gameConfig;

  // Clear canvas with dark background
  ctx.fillStyle = '#2a2a3e';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Draw grid (optional, helps with positioning)
  drawGrid();

  // Draw all players
  Object.values(players).forEach(player => {
    drawPlayer(player);
  });

  // Draw local player on top with highlight
  if (game.localPlayer) {
    drawPlayer(game.localPlayer, true);
  }
}

// Draw grid pattern on canvas
function drawGrid() {
  const { ctx, gameConfig } = game;
  const { WIDTH, HEIGHT } = gameConfig;
  const gridSize = 50;

  ctx.strokeStyle = 'rgba(102, 126, 234, 0.1)';
  ctx.lineWidth = 0.5;

  // Draw vertical lines
  for (let x = 0; x < WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }

  // Draw horizontal lines
  for (let y = 0; y < HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }
}

// Draw a single player
function drawPlayer(player, isLocalPlayer = false) {
  const { ctx, gameConfig } = game;
  const { PLAYER_SIZE } = gameConfig;

  const spriteSize = 64;
  const spriteX = player.x - spriteSize / 2;
  const spriteY = player.y - spriteSize / 2;

  // Draw animated sprite
  const hasSprite = spriteLoader.drawAnimatedSprite(ctx, 'swordsman_idle', spriteX, spriteY, spriteSize, spriteSize);
  
  // If no sprite, draw fallback colored square
  if (!hasSprite) {
    ctx.fillStyle = player.color;
    ctx.fillRect(
      player.x - PLAYER_SIZE / 2,
      player.y - PLAYER_SIZE / 2,
      PLAYER_SIZE,
      PLAYER_SIZE
    );
  }

  // Draw border
  ctx.strokeStyle = isLocalPlayer ? '#00ff00' : '#fff';
  ctx.lineWidth = isLocalPlayer ? 3 : 2;
  ctx.strokeRect(
    player.x - PLAYER_SIZE / 2,
    player.y - PLAYER_SIZE / 2,
    PLAYER_SIZE,
    PLAYER_SIZE
  );

  // Draw player name
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(player.name, player.x, player.y - PLAYER_SIZE / 2 - 10);

  // Draw velocity indicator (optional)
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

// Main game loop
function gameLoop() {
  // Handle input
  handleMovement();

  // Render
  render();

  // Continue loop
  requestAnimationFrame(gameLoop);
}

// Start the game when the page loads
document.addEventListener('DOMContentLoaded', init);
