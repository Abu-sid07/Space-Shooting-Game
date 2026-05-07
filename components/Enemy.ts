import { Rect } from '../utils/collision';

export class Enemy implements Rect {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  markedForDeletion: boolean;
  color: string;
  emoji: string;

  constructor(x: number, y: number, width: number, height: number, speed: number, emoji: string) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.markedForDeletion = false;
    this.color = '#ff0000';
    this.emoji = emoji;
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
    ctx.fillText(this.emoji, this.x, this.y);
  }
}
