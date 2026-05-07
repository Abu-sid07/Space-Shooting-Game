import { Rect } from '../utils/collision';

export class Player implements Rect {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  color: string;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.width = 60; // Increased size (was 40)
    this.height = 60; // Increased size (was 40)
    this.x = canvasWidth / 2 - this.width / 2;
    this.y = canvasHeight - this.height - 20;
    this.speed = 300; // px per second
    this.color = '#00ff00';
  }

  draw(ctx: CanvasRenderingContext2D, shipImage: HTMLImageElement | null) {
    if (shipImage) {
      ctx.drawImage(shipImage, this.x, this.y, this.width, this.height);
    } else {
      // Fallback if image not loaded
      ctx.font = `${this.width}px sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('🚀', this.x, this.y);
    }
  }

  update(input: { left: boolean; right: boolean }, deltaTime: number, canvasWidth: number) {
    if (input.left) {
      this.x -= this.speed * (deltaTime / 1000);
    }
    if (input.right) {
      this.x += this.speed * (deltaTime / 1000);
    }

    // Clamp to bounds
    if (this.x < 0) this.x = 0;
    if (this.x > canvasWidth - this.width) this.x = canvasWidth - this.width;
  }
}
