class Renderer {
  constructor(canvasId, gameConfig) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.gameConfig = gameConfig;
  }

  clear() {
    const { WIDTH, HEIGHT } = this.gameConfig;
    this.ctx.fillStyle = '#2a2a3e';
    this.ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  drawGrid() {
    const { WIDTH, HEIGHT } = this.gameConfig;
    const gridSize = 50;

    this.ctx.strokeStyle = 'rgba(102, 126, 234, 0.1)';
    this.ctx.lineWidth = 0.5;

    for (let x = 0; x < WIDTH; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, HEIGHT);
      this.ctx.stroke();
    }

    for (let y = 0; y < HEIGHT; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(WIDTH, y);
      this.ctx.stroke();
    }
  }

  /**
   * Draw a single player
   * @param {Player} player - Player object
   * @param {AnimationManager} animationManager - Animation manager
   * @param {boolean} isLocalPlayer - Is this the local player?
   */
  drawPlayer(player, animationManager, isLocalPlayer = false) {
    const { PLAYER_SIZE } = this.gameConfig;
    const spriteSize = 64;
    const spriteX = player.x - spriteSize / 2;
    const spriteY = player.y - spriteSize / 2;

    const animationName = animationManager.getAnimationName(player);

    const hasSprite = animationManager.drawAnimatedSprite(
      this.ctx,
      animationName,
      spriteX,
      spriteY,
      spriteSize,
      spriteSize
    );

    if (!hasSprite) {
      this.ctx.fillStyle = player.color;
      this.ctx.fillRect(
        player.x - PLAYER_SIZE / 2,
        player.y - PLAYER_SIZE / 2,
        PLAYER_SIZE,
        PLAYER_SIZE
      );
    }

    this.ctx.strokeStyle = isLocalPlayer ? '#00ff00' : '#fff';
    this.ctx.lineWidth = isLocalPlayer ? 3 : 2;
    this.ctx.strokeRect(
      player.x - PLAYER_SIZE / 2,
      player.y - PLAYER_SIZE / 2,
      PLAYER_SIZE,
      PLAYER_SIZE
    );

    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 12px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(player.name, player.x, player.y - PLAYER_SIZE / 2 - 10);

    if (player.vx !== 0 || player.vy !== 0) {
      this.ctx.strokeStyle = 'rgba(102, 126, 234, 0.5)';
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(player.x, player.y);
      this.ctx.lineTo(
        player.x + player.vx * 3,
        player.y + player.vy * 3
      );
      this.ctx.stroke();
    }
  }

  /**
   * Render the entire game scene
   * @param {Player[]} players - Array of players
   * @param {Player} localPlayer - Local player
   * @param {AnimationManager} animationManager - Animation manager
   */
  render(players, localPlayer, animationManager) {
    this.clear();
    this.drawGrid();

    // Draw all other players
    players.forEach(player => {
      if (!localPlayer || player.id !== localPlayer.id) {
        this.drawPlayer(player, animationManager, false);
      }
    });

    // Draw local player on top with highlight
    if (localPlayer) {
      this.drawPlayer(localPlayer, animationManager, true);
    }
  }
}
