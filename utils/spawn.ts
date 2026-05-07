import { Enemy } from '../components/Enemy';

export function spawnEnemy(canvasWidth: number, speed: number): Enemy {
  const width = 30;
  const height = 30;
  // Pseudo-random X position within canvas bounds
  const x = Math.random() * (canvasWidth - width);
  const y = -height; // Start just above the screen
  
  const emojis = ['🛸', '👽', '👾', '☄️'];
  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

  return new Enemy(x, y, width, height, speed, randomEmoji);
}
