'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Player } from './Player';
import { Enemy } from './Enemy';
import { Bullet } from './Bullet';
import { Particle } from './Particle';
import { PowerUp, PowerUpType } from './PowerUp';
import { spawnEnemy } from '../utils/spawn';
import { intersects } from '../utils/collision';
import { useAnimationFrame } from '../hooks/useAnimationFrame';
import Hud from './Hud';

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Game State
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [respawning, setRespawning] = useState(false);
  const [highScore, setHighScore] = useState(0);
  
  // Refs for game entities and logic (mutable state for game loop)
  const playerRef = useRef<Player | null>(null);
  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const inputRef = useRef({ left: false, right: false, shoot: false });
  const lastShotTimeRef = useRef(0);
  const enemySpawnTimerRef = useRef(0);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const isGameOverRef = useRef(false);
  const respawningRef = useRef(false);
  const isUpgradingRef = useRef(false);
  const doubleShotActiveRef = useRef(false);
  const doubleShotTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const shipImagesRef = useRef<HTMLImageElement[]>([]);
  
  // Audio Refs
  const shootSoundRef = useRef<HTMLAudioElement | null>(null);
  const explosionSoundRef = useRef<HTMLAudioElement | null>(null);
  const levelUpSoundRef = useRef<HTMLAudioElement | null>(null);
  const gameOverSoundRef = useRef<HTMLAudioElement | null>(null);
  const powerUpSoundRef = useRef<HTMLAudioElement | null>(null);

  // Constants
  const ASPECT_RATIO = 9 / 16; // Mobile Portrait
  const BASE_ENEMY_SPAWN_INTERVAL = 1500; // ms (start slower)
  const SHOT_COOLDOWN = 200; // ms (5 shots/sec)
  const LEVEL_SCORE_THRESHOLD = 75; // Points per level

  // Load High Score on Mount
  useEffect(() => {
    const saved = localStorage.getItem('trae-shooter-highscore');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  // Initialize Game
  const initGame = useCallback((width: number, height: number) => {
    playerRef.current = new Player(width, height);
    bulletsRef.current = [];
    enemiesRef.current = [];
    particlesRef.current = [];
    powerUpsRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    levelRef.current = 1;
    setLevel(1);
    setShowLevelUp(false);
    livesRef.current = 3;
    setLives(3);
    doubleShotActiveRef.current = false;
    if (doubleShotTimerRef.current) clearTimeout(doubleShotTimerRef.current);
    isGameOverRef.current = false;
    setGameOver(false);
    respawningRef.current = false;
    setRespawning(false);
    inputRef.current = { left: false, right: false, shoot: false };
    enemySpawnTimerRef.current = 0;
  }, []);

  const getShipIndex = (lvl: number) => {
    if (lvl >= 1 && lvl <= 2) return 0; // ship1
    if (lvl >= 3 && lvl <= 4) return 1; // ship2
    if (lvl >= 5 && lvl <= 6) return 2; // ship3
    if (lvl >= 7 && lvl <= 8) return 3; // ship4
    return 4; // ship5 (lvl 9+)
  };

  const playSound = (soundRef: React.MutableRefObject<HTMLAudioElement | null>) => {
    if (soundRef.current) {
        soundRef.current.currentTime = 0;
        soundRef.current.play().catch(() => {}); // Ignore autoplay errors
    }
  };

  const handleLifeLost = (width: number, height: number) => {
    // Prevent multiple calls if already game over or respawning
    if (isGameOverRef.current || respawningRef.current) return;

    livesRef.current -= 1;
    setLives(livesRef.current);

    if (livesRef.current > 0) {
      // Pause for "Life Review"
      respawningRef.current = true;
      setRespawning(true);
      
      // Play explosion sound
      playSound(explosionSoundRef);

      // Create explosion at player position
      if (playerRef.current) {
         for (let i = 0; i < 20; i++) {
           particlesRef.current.push(new Particle(
             playerRef.current.x + playerRef.current.width / 2, 
             playerRef.current.y + playerRef.current.height / 2, 
             '#00ff00' // Player color
           ));
         }
      }

      setTimeout(() => {
        // Auto-restart logic after review: Reset player position and clear enemies
        if (playerRef.current) {
          playerRef.current.x = width / 2 - playerRef.current.width / 2;
          playerRef.current.y = height - playerRef.current.height - 20;
        }
        // Clear enemies and bullets to give a fresh start for the wave
        enemiesRef.current = [];
        bulletsRef.current = [];
        enemySpawnTimerRef.current = 0; // Reset spawn timer
        
        respawningRef.current = false;
        setRespawning(false);
      }, 2000); // 2 second pause to review death
    } else {
      isGameOverRef.current = true;
      setGameOver(true);
      playSound(gameOverSoundRef); // Play Game Over Sound
      // Update High Score
      if (scoreRef.current > highScore) {
        setHighScore(scoreRef.current);
        localStorage.setItem('trae-shooter-highscore', scoreRef.current.toString());
      }
    }
  };

  // Resize Handler & Video Init
  useEffect(() => {
    // Load background video
    const video = document.createElement('video');
    video.src = '/back-video.mp4';
    video.loop = true;
    video.muted = true;
    video.play().catch(e => console.log('Video autoplay blocked:', e));
    bgVideoRef.current = video;

    // Load ship images (1-5)
    const ships = ['/ship1.png', '/ship2.png', '/ship3.png', '/ship4.png', '/ship5.png'];
    ships.forEach(src => {
      const img = new Image();
      img.src = src;
      shipImagesRef.current.push(img);
    });

    // Load Audio
    shootSoundRef.current = new Audio('/shoot.mp3');
    explosionSoundRef.current = new Audio('/explosion.mp3');
    levelUpSoundRef.current = new Audio('/levelup.mp3');
    gameOverSoundRef.current = new Audio('/gameover.mp3');
    powerUpSoundRef.current = new Audio('/powerup.mp3');
    
    // Preload sounds
    [shootSoundRef.current, explosionSoundRef.current, levelUpSoundRef.current, gameOverSoundRef.current, powerUpSoundRef.current].forEach(audio => {
        if(audio) audio.volume = 0.5;
    });

    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        const { clientWidth, clientHeight } = container;

        // Calculate size maintaining 4:3 aspect ratio
        let width = clientWidth;
        let height = clientWidth / ASPECT_RATIO;

        if (height > clientHeight) {
          height = clientHeight;
          width = clientHeight * ASPECT_RATIO;
        }

        // Set canvas resolution
        canvas.width = width;
        canvas.height = height;

        // Re-initialize player position if needed, or update bounds
        if (!playerRef.current) {
          initGame(width, height);
        } else {
          // Keep player within new bounds
          playerRef.current.y = height - playerRef.current.height - 20;
          if (playerRef.current.x > width - playerRef.current.width) {
            playerRef.current.x = width - playerRef.current.width;
          }
        }
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial size

    return () => window.removeEventListener('resize', handleResize);
  }, [initGame]);

  // Input Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') inputRef.current.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') inputRef.current.right = true;
      if (e.code === 'Space') inputRef.current.shoot = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') inputRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') inputRef.current.right = false;
      if (e.code === 'Space') inputRef.current.shoot = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleMobileInput = (direction: 'left' | 'right', active: boolean) => {
    if (direction === 'left') inputRef.current.left = active;
    if (direction === 'right') inputRef.current.right = active;
  };

  const handleShoot = () => {
    inputRef.current.shoot = true;
    // Reset immediately for tap behavior if needed, 
    // but loop handles continuous holding. 
    // For specific button tap, we might want to just set it briefly or let the loop handle it.
    // Let's rely on the loop checking inputRef.current.shoot
    setTimeout(() => { inputRef.current.shoot = false; }, 100);
  };

  // Game Loop
  useAnimationFrame((deltaTime) => {
    if (isGameOverRef.current || !canvasRef.current || !playerRef.current) return;
    
    // Pause updates during "Life Review" (respawning)
    if (respawningRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvasRef.current;

    // Clear Canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw Background
    if (bgVideoRef.current && bgVideoRef.current.readyState >= 2) {
      // Draw video to cover the canvas
      // Calculate aspect ratios to simulate "object-fit: cover"
      const vid = bgVideoRef.current;
      const vidRatio = vid.videoWidth / vid.videoHeight;
      const canvasRatio = width / height;
      
      let renderW, renderH, offsetX, offsetY;
      
      if (canvasRatio > vidRatio) {
        // Canvas is wider than video (fit width, crop height)
        renderW = width;
        renderH = width / vidRatio;
        offsetX = 0;
        offsetY = (height - renderH) / 2;
      } else {
        // Canvas is taller than video (fit height, crop width)
        renderH = height;
        renderW = height * vidRatio;
        offsetX = (width - renderW) / 2;
        offsetY = 0;
      }
      
      ctx.drawImage(vid, offsetX, offsetY, renderW, renderH);
    } else {
      // Fallback color: Deep space with reddish/purple tint to match the theme
      ctx.fillStyle = '#1a103c'; 
      ctx.fillRect(0, 0, width, height);
    }

    // Determine ship image based on level
    const shipIndex = getShipIndex(levelRef.current);
    const currentShipImg = shipImagesRef.current[shipIndex] || null;

    // Handle Upgrade Showcase Mode
    if (isUpgradingRef.current) {
        // Just draw the player in center and exit (pause game logic)
        playerRef.current.draw(ctx, currentShipImg);
        return;
    }

    // Update Player
    playerRef.current.update(inputRef.current, deltaTime, width);
    playerRef.current.draw(ctx, currentShipImg);

    // Handle Shooting
    if (inputRef.current.shoot) {
      const now = Date.now();
      if (now - lastShotTimeRef.current >= SHOT_COOLDOWN) {
        if (doubleShotActiveRef.current) {
          // Double Shot Logic
          bulletsRef.current.push(new Bullet(playerRef.current.x + 5, playerRef.current.y));
          bulletsRef.current.push(new Bullet(playerRef.current.x + playerRef.current.width - 9, playerRef.current.y));
        } else {
          // Single Shot Logic
          const bulletX = playerRef.current.x + playerRef.current.width / 2 - 2;
          const bulletY = playerRef.current.y;
          bulletsRef.current.push(new Bullet(bulletX, bulletY));
        }
        lastShotTimeRef.current = now;
        playSound(shootSoundRef); // Play Shoot Sound
      }
    }

    // Update Bullets
    bulletsRef.current.forEach(bullet => bullet.update(deltaTime));
    bulletsRef.current = bulletsRef.current.filter(b => !b.markedForDeletion);
    bulletsRef.current.forEach(b => b.draw(ctx));

    // Update PowerUps
    powerUpsRef.current.forEach(p => p.update(deltaTime, height));
    powerUpsRef.current = powerUpsRef.current.filter(p => !p.markedForDeletion);
    powerUpsRef.current.forEach(p => p.draw(ctx));

    // Check Player-PowerUp Collision
    powerUpsRef.current.forEach(p => {
        if (!p.markedForDeletion && playerRef.current && intersects(playerRef.current, p)) {
            p.markedForDeletion = true;
            playSound(powerUpSoundRef);
            
            if (p.type === 'double-shot') {
                doubleShotActiveRef.current = true;
                if (doubleShotTimerRef.current) clearTimeout(doubleShotTimerRef.current);
                doubleShotTimerRef.current = setTimeout(() => {
                    doubleShotActiveRef.current = false;
                }, 10000); // 10 seconds duration
            } else if (p.type === 'life') {
                if (livesRef.current < 5) {
                    livesRef.current += 1;
                    setLives(livesRef.current);
                }
            }
        }
    });

    // Update Particles
    particlesRef.current.forEach(p => p.update(deltaTime));
    particlesRef.current = particlesRef.current.filter(p => !p.markedForDeletion);
    particlesRef.current.forEach(p => p.draw(ctx));

    // Spawn Enemies
    enemySpawnTimerRef.current += deltaTime;
    
    // Calculate spawn interval based on level (caps at 200ms minimum)
    const currentSpawnInterval = Math.max(200, BASE_ENEMY_SPAWN_INTERVAL - (levelRef.current - 1) * 100);
    
    if (enemySpawnTimerRef.current > currentSpawnInterval) {
      // Speed increases with level: Base 60 + 20 per level
      const currentSpeed = 60 + (levelRef.current - 1) * 20;
      enemiesRef.current.push(spawnEnemy(width, currentSpeed)); 
      enemySpawnTimerRef.current = 0;
    }

    // Update Enemies & Collision
    // Use a reverse loop or copy to safely handle array modification, but standard loop works if we check length
    // Actually, iterate over a copy so modifications don't break the loop, but we want to break on life lost.
    // Let's use a standard for loop and check if enemies array was cleared.
    for (let i = 0; i < enemiesRef.current.length; i++) {
      const enemy = enemiesRef.current[i];
      if (!enemy) break; // Array might have been cleared

      enemy.update(deltaTime, height);
      
      // Check Game Over (Enemy reached bottom)
      if (enemy.y + enemy.height >= height) {
        handleLifeLost(width, height);
        break; // Stop processing this frame immediately
      }

      // Check Collision with Player
      if (playerRef.current && intersects(playerRef.current, enemy)) {
        handleLifeLost(width, height);
        break; // Stop processing this frame immediately
      }
    }

    // Check Bullet-Enemy Collisions
    bulletsRef.current.forEach(bullet => {
      enemiesRef.current.forEach(enemy => {
        if (!bullet.markedForDeletion && !enemy.markedForDeletion && intersects(bullet, enemy)) {
          bullet.markedForDeletion = true;
          enemy.markedForDeletion = true;
          scoreRef.current += 10;
          setScore(scoreRef.current);
          playSound(explosionSoundRef); // Play Explosion Sound
          
          // Spawn explosion particles
          for (let i = 0; i < 10; i++) {
             particlesRef.current.push(new Particle(
               enemy.x + enemy.width / 2, 
               enemy.y + enemy.height / 2, 
               enemy.color
             ));
          }

          // Random PowerUp Spawn (10% chance)
          if (Math.random() < 0.1) {
             const type = Math.random() < 0.7 ? 'double-shot' : 'life'; // 70% Double Shot, 30% Life
             powerUpsRef.current.push(new PowerUp(enemy.x, enemy.y, type));
          }

          // Level Up Check
          const newLevel = Math.floor(scoreRef.current / LEVEL_SCORE_THRESHOLD) + 1;
          if (newLevel > levelRef.current) {
            const oldShipIdx = getShipIndex(levelRef.current);
            const newShipIdx = getShipIndex(newLevel);
            
            levelRef.current = newLevel;
            setLevel(newLevel);
            setShowLevelUp(true);
            playSound(levelUpSoundRef); // Play Level Up Sound
            setTimeout(() => setShowLevelUp(false), 3000); // Show "Level Up" for 3s
            
            // Check for ship upgrade
            if (newShipIdx !== oldShipIdx) {
                isUpgradingRef.current = true;
                
                // Center Player
                if (playerRef.current) {
                    playerRef.current.x = width / 2 - playerRef.current.width / 2;
                    playerRef.current.y = height / 2 - playerRef.current.height / 2;
                }
                
                // Clear enemies for clean showcase
                enemiesRef.current = [];
                bulletsRef.current = [];
                
                // After 2s, resume game and move player to bottom
                setTimeout(() => {
                    if (playerRef.current) {
                        playerRef.current.x = width / 2 - playerRef.current.width / 2;
                        playerRef.current.y = height - playerRef.current.height - 20;
                    }
                    isUpgradingRef.current = false;
                }, 2000);
            }
          }
        }
      });
    });

    // Remove dead enemies
    enemiesRef.current = enemiesRef.current.filter(e => !e.markedForDeletion);
    enemiesRef.current.forEach(e => e.draw(ctx));
  });

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block bg-gray-900 shadow-2xl"
        onMouseDown={handleShoot} // Simple click to shoot for desktop
      />
      <Hud 
        score={score} 
        highScore={highScore}
        lives={lives}
        level={level}
        showLevelUp={showLevelUp}
        gameOver={gameOver}
        respawning={respawning}
        onRestart={() => {
            if (canvasRef.current) {
                initGame(canvasRef.current.width, canvasRef.current.height);
            }
        }}
        onInput={handleMobileInput}
        onShoot={handleShoot}
      />
    </div>
  );
};

export default GameCanvas;
