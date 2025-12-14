/**
 * Player class - represents a single player in the game
 */
class Player {
  constructor(id, name, x, y, color) {
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.color = color;
    this.vx = 0;
    this.vy = 0;
    
    // Animation state
    this.animationState = 'idle';
    this.lastStateChange = Date.now();
  }

  update(deltaTime) {
    // Update player position based on velocity
    this.x += this.vx;
    this.y += this.vy;
  }

  setVelocity(vx, vy) {
    this.vx = vx;
    this.vy = vy;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  setAnimationState(state) {
    if (this.animationState !== state) {
      this.animationState = state;
      this.lastStateChange = Date.now();
    }
  }

  getAnimationState() {
    return this.animationState;
  }

  isMoving() {
    return this.vx !== 0 || this.vy !== 0;
  }

  isAttacking() {
    return this.animationState === 'attack';
  }

  getTimeSinceStateChange() {
    return Date.now() - this.lastStateChange;
  }
}
