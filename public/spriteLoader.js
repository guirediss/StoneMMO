// Sprite loader and manager
const spriteLoader = {
  sprites: {},
  
  // Load a sprite image
  loadSprite(name, path) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.sprites[name] = img;
        console.log(`✓ Sprite loaded: ${name}`);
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

  // Draw sprite at position
  drawSprite(ctx, name, x, y, width, height) {
    const sprite = this.getSprite(name);
    if (sprite) {
      ctx.drawImage(sprite, x, y, width, height);
      return true;
    }
    return false;
  }
};