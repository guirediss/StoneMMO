class SocketManager {
  constructor() {
    this.socket = null;
    this.playerId = null;
    
    // Callbacks
    this.onPlayerInit = null;
    this.onPlayersUpdate = null;
    this.onPlayerJoined = null;
    this.onPlayerPositionUpdate = null;
    this.onPlayerLeft = null;
    this.onChatMessage = null;
    this.onPlayerNameChanged = null;
    this.onPlayerAttack = null;
  }

  connect() {
    this.socket = io();
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.socket.on('playerInit', (data) => {
      this.playerId = data.playerId;
      if (this.onPlayerInit) this.onPlayerInit(data);
    });

    this.socket.on('playersUpdate', (data) => {
      if (this.onPlayersUpdate) this.onPlayersUpdate(data);
    });

    this.socket.on('playerJoined', (data) => {
      if (this.onPlayerJoined) this.onPlayerJoined(data);
    });

    this.socket.on('playerPositionUpdate', (data) => {
      if (this.onPlayerPositionUpdate) this.onPlayerPositionUpdate(data);
    });

    this.socket.on('playerLeft', (data) => {
      if (this.onPlayerLeft) this.onPlayerLeft(data);
    });

    this.socket.on('chatMessageBroadcast', (data) => {
      if (this.onChatMessage) this.onChatMessage(data);
    });

    this.socket.on('playerNameChanged', (data) => {
      if (this.onPlayerNameChanged) this.onPlayerNameChanged(data);
    });

    this.socket.on('playerAttack', (data) => {
      if (this.onPlayerAttack) this.onPlayerAttack(data);
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });
  }

  emitPlayerMove(vx, vy) {
    if (this.socket) {
      this.socket.emit('playerMove', { vx, vy });
    }
  }

  emitChatMessage(text) {
    if (this.socket) {
      this.socket.emit('chatMessage', { text });
    }
  }

  emitChangeName(name) {
    if (this.socket) {
      this.socket.emit('changeName', { name });
    }
  }

  emitPlayerAttack(x, y) {
    if (this.socket) {
      this.socket.emit('playerAttack', { x, y });
    }
  }

  isConnected() {
    return this.socket && this.socket.connected;
  }
}
