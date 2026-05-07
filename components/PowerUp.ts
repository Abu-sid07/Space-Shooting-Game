import { Rect } from '../utils/collision';

export type PowerUpType = 'double-shot' | 'life' | 'shield';

export class PowerUp implements Rect {
  x: number;
  y: number;
  width: number;
  height: number;
  type: PowerUpType;
  markedForDeletion: boolean;
  speed: number;

  constructor(x: number, y: number, type: PowerUpType) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 30;
    this.type = type;
    this.markedForDeletion = false;
    this.speed = 100; // Slower than enemies
  }

  update(deltaTime: number, canvasHeight: number) {
    this.y += this.speed * (deltaTime / 1000);
    if (this.y > canvasHeight) {
      this.markedForDeletion = true;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.font = `${this.width}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    
    let emoji = '⚡';
    if (this.type === 'double-shot') emoji = '🔥';
    else if (this.type === 'life') emoji = '❤️';
    else if (this.type === 'shield') emoji = '🛡️';

    ctx.fillText(emoji, this.x, this.y);
  }
}
