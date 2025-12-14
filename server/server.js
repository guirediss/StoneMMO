const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Game state
const gameState = {
  players: {},
  nextPlayerId: 1
};

const GAME_CONFIG = {
  WIDTH: 1000,
  HEIGHT: 600,
  PLAYER_SIZE: 30,
  PLAYER_SPEED: 5,
  MAP_BOUNDARY: 20
};

// Socket.IO event handlers
io.on('connection', (socket) => {
  console.log('New player connected:', socket.id);

  // Assign a player ID and initial position
  const playerId = gameState.nextPlayerId++;
  const player = {
    id: playerId,
    socketId: socket.id,
    x: Math.random() * (GAME_CONFIG.WIDTH - GAME_CONFIG.PLAYER_SIZE * 2) + GAME_CONFIG.PLAYER_SIZE,
    y: Math.random() * (GAME_CONFIG.HEIGHT - GAME_CONFIG.PLAYER_SIZE * 2) + GAME_CONFIG.PLAYER_SIZE,
    color: `hsl(${Math.random() * 360}, 70%, 60%)`,
    name: `Player${playerId}`,
    vx: 0,
    vy: 0
  };

  gameState.players[playerId] = player;

  // Send the new player their ID and initial state
  socket.emit('playerInit', {
    playerId: playerId,
    player: player,
    gameConfig: GAME_CONFIG
  });

  // Send all existing players to the new player
  socket.emit('playersUpdate', {
    players: Object.values(gameState.players).filter(p => p.id !== playerId)
  });

  // Notify all other players about the new player
  socket.broadcast.emit('playerJoined', {
    player: player
  });

  // Handle player movement
  socket.on('playerMove', (data) => {
    if (gameState.players[playerId]) {
      const p = gameState.players[playerId];
      p.vx = data.vx || 0;
      p.vy = data.vy || 0;

      // Update position
      p.x += p.vx;
      p.y += p.vy;

      // Boundary checking
      p.x = Math.max(GAME_CONFIG.MAP_BOUNDARY, Math.min(p.x, GAME_CONFIG.WIDTH - GAME_CONFIG.PLAYER_SIZE - GAME_CONFIG.MAP_BOUNDARY));
      p.y = Math.max(GAME_CONFIG.MAP_BOUNDARY, Math.min(p.y, GAME_CONFIG.HEIGHT - GAME_CONFIG.PLAYER_SIZE - GAME_CONFIG.MAP_BOUNDARY));

      // Broadcast updated position to all clients
      io.emit('playerPositionUpdate', {
        playerId: playerId,
        x: p.x,
        y: p.y,
        vx: p.vx,
        vy: p.vy
      });
    }
  });

  // Handle chat messages
  socket.on('chatMessage', (data) => {
    if (gameState.players[playerId]) {
      const message = {
        playerId: playerId,
        playerName: gameState.players[playerId].name,
        playerColor: gameState.players[playerId].color,
        text: data.text,
        timestamp: Date.now()
      };

      // Broadcast message to all clients
      io.emit('chatMessageBroadcast', message);
      console.log(`[${message.playerName}]: ${message.text}`);
    }
  });

  // Handle player name change
  socket.on('changeName', (data) => {
    if (gameState.players[playerId]) {
      gameState.players[playerId].name = data.name.substring(0, 20) || `Player${playerId}`;
      
      io.emit('playerNameChanged', {
        playerId: playerId,
        name: gameState.players[playerId].name
      });
    }
  });

  // Handle player attack
  socket.on('playerAttack', (data) => {
    if (gameState.players[playerId]) {
      // Broadcast attack event to all clients
      io.emit('playerAttack', {
        playerId: playerId,
        x: data.x,
        y: data.y,
        timestamp: Date.now()
      });
      
      console.log(`⚔️ ${gameState.players[playerId].name} attacked!`);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    
    const player = gameState.players[playerId];
    if (player) {
      delete gameState.players[playerId];
      
      // Notify all clients that player disconnected
      io.emit('playerLeft', {
        playerId: playerId
      });
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🎮 MMORPG 2D Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket connection enabled via Socket.IO\n`);
});
