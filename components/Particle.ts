export class Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  color: string;
  life: number; // 0 to 1
  decay: number;
  markedForDeletion: boolean;

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 3 + 1; // Random size 1-4
    this.speedX = (Math.random() - 0.5) * 200; // Random horizontal speed
    this.speedY = (Math.random() - 0.5) * 200; // Random vertical speed
    this.color = color;
    this.life = 1.0;
    this.decay = Math.random() * 0.02 + 0.01; // Random decay rate
    this.markedForDeletion = false;
  }

  update(deltaTime: number) {
    this.x += this.speedX * (deltaTime / 1000);
    this.y += this.speedY * (deltaTime / 1000);
    this.life -= this.decay;

    if (this.life <= 0) {
      this.markedForDeletion = true;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
