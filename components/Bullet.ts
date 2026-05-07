import { Rect } from '../utils/collision';

export class Bullet implements Rect {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  markedForDeletion: boolean;
  color: string;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.width = 4;
    this.height = 10;
    this.speed = 500;
    this.markedForDeletion = false;
    this.color = '#ffff00';
  }

  update(deltaTime: number) {
    this.y -= this.speed * (deltaTime / 1000);
    if (this.y < 0) {
      this.markedForDeletion = true;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}
