// Sprite loader and manager
const spriteLoader = {
  sprites: {},
  animations: {},
  
  // Load a sprite image
  loadSprite(name, path) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.sprites[name] = img;
        console.log(`✓ Sprite loaded: ${name} (${img.width}x${img.height})`);
        resolve(img);
      };
      img.onerror = () => {
        console.warn(`✗ Sprite not found: ${path}`);
        resolve(null);
      };
      img.src = path;
    });
  },

  // Get sprite by name
  getSprite(name) {
    return this.sprites[name] || null;
  },

  // Check if sprite exists
  hasSprite(name) {
    return name in this.sprites;
  },

  // Setup sprite animation frames
  createAnimation(name, spriteName, frameWidth, frameHeight, frameCount, fps = 8) {
    this.animations[name] = {
      spriteName: spriteName,
      frameWidth: frameWidth,
      frameHeight: frameHeight,
      frameCount: frameCount,
      fps: fps,
      frameDuration: 1000 / fps, // milliseconds per frame
      currentFrame: 0,
      lastFrameTime: Date.now()
    };
    console.log(`✓ Animation created: ${name} (${frameCount} frames at ${fps} fps)`);
  },

  // Get current frame index for animation
  getCurrentFrame(animationName) {
    const anim = this.animations[animationName];
    if (!anim) return 0;

    const now = Date.now();
    const elapsed = now - anim.lastFrameTime;

    if (elapsed > anim.frameDuration) {
      anim.currentFrame = (anim.currentFrame + 1) % anim.frameCount;
      anim.lastFrameTime = now;
    }

    return anim.currentFrame;
  },

  // Draw sprite frame at position
  drawAnimatedSprite(ctx, animationName, x, y, width, height) {
    const anim = this.animations[animationName];
    if (!anim) return false;

    const sprite = this.getSprite(anim.spriteName);
    if (!sprite) return false;

    const frameIndex = this.getCurrentFrame(animationName);
    const frameX = (frameIndex % Math.floor(sprite.width / anim.frameWidth)) * anim.frameWidth;
    const frameY = Math.floor(frameIndex / Math.floor(sprite.width / anim.frameWidth)) * anim.frameHeight;

    ctx.drawImage(
      sprite,
      frameX,
      frameY,
      anim.frameWidth,
      anim.frameHeight,
      x,
      y,
      width,
      height
    );
    return true;
  },

  // Draw sprite at position (static)
  drawSprite(ctx, name, x, y, width, height) {
    const sprite = this.getSprite(name);
    if (sprite) {
      ctx.drawImage(sprite, x, y, width, height);
      return true;
    }
    return false;
  }
};