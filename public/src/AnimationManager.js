/**
 * AnimationManager - manages all sprite animations and state transitions
 */
class AnimationManager {
  constructor() {
    this.animations = {};
    this.playerAnimationStates = {};
  }

  /**
   * Create an animation
   * @param {string} name - Animation name (e.g., 'swordsman_idle')
   * @param {string} spriteName - Sprite sheet name
   * @param {number} frameWidth - Width of each frame
   * @param {number} frameHeight - Height of each frame
   * @param {number} frameCount - Number of frames
   * @param {number} fps - Frames per second
   */
  createAnimation(name, spriteName, frameWidth, frameHeight, frameCount, fps) {
    spriteLoader.createAnimation(name, spriteName, frameWidth, frameHeight, frameCount, fps);
  }

  /**
   * Get the animation to play for a player
   * @param {Player} player - Player object
   * @returns {string} Animation name
   */
  getAnimationName(player) {
    // Check if attacking
    if (player.isAttacking()) {
      const timeSinceAttack = player.getTimeSinceStateChange();
      // Attack animation lasts about 670ms (8 frames at 12 fps)
      if (timeSinceAttack < 670) {
        return 'swordsman_attack';
      } else {
        // Attack finished, return to idle
        player.setAnimationState('idle');
        return 'swordsman_idle';
      }
    }

    // Default to idle animation
    return 'swordsman_idle';
  }

  /**
   * Draw an animated sprite
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   * @param {string} animationName - Animation name
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} width - Width to draw
   * @param {number} height - Height to draw
   * @returns {boolean} Success
   */
  drawAnimatedSprite(ctx, animationName, x, y, width, height) {
    return spriteLoader.drawAnimatedSprite(ctx, animationName, x, y, width, height);
  }

  /**
   * Load all game sprites
   */
  async loadSprites() {
    console.log('Loading sprites...');

    // Load sprite sheets
    await spriteLoader.loadSprite('swordsman_idle', 'src/sprites/Swordsman_lvl1_Idle_without_shadow.png');
    await spriteLoader.loadSprite('swordsman_attack', 'src/sprites/Swordsman_lvl1_attack_without_shadow.png');

    // Setup animations
    this.createAnimation('swordsman_idle', 'swordsman_idle', 64, 64, 4, 5);
    this.createAnimation('swordsman_attack', 'swordsman_attack', 64, 64, 8, 12);

    console.log('✓ Sprites ready');
  }
}
