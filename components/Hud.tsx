import React from 'react';

interface HudProps {
  score: number;
  highScore: number;
  lives: number;
  level: number;
  showLevelUp: boolean;
  gameOver: boolean;
  respawning?: boolean; // Optional to support existing usage
  onRestart: () => void;
  onInput: (direction: 'left' | 'right', active: boolean) => void;
  onShoot: () => void;
}

const Hud: React.FC<HudProps> = ({ score, highScore, lives, level, showLevelUp, gameOver, respawning, onRestart, onInput, onShoot }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between">
      {/* Header: Score, Level & Lives */}
      <div className="p-4 flex justify-between items-start">
        <div className="flex flex-col">
          <div className="text-white text-2xl font-bold font-mono">
            Score: {score}
          </div>
          <div className="text-yellow-400 text-sm font-bold font-mono">
             HI: {highScore}
          </div>
          <div className="text-yellow-400 text-xl font-bold font-mono">
            Level: {level}
          </div>
        </div>
        <div className="text-red-500 text-2xl font-bold">
          {'❤'.repeat(lives)}
        </div>
      </div>

      {/* Level Up Message */}
      {showLevelUp && !gameOver && !respawning && (
        <div className="absolute top-1/4 left-0 right-0 flex items-center justify-center animate-bounce">
            <h2 className="text-5xl text-yellow-300 font-extrabold shadow-black drop-shadow-lg">LEVEL UP!</h2>
        </div>
      )}

      {/* Life Review / Respawn Message */}
      {respawning && !gameOver && (
        <div className="absolute inset-0 flex items-center justify-center">
            <h2 className="text-4xl text-yellow-400 font-bold animate-pulse">LIFE REVIEW</h2>
        </div>
      )}

      {/* Game Over Overlay */}
      {gameOver && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center pointer-events-auto">
          <h1 className="text-4xl text-red-500 font-bold mb-4">GAME OVER</h1>
          <p className="text-white text-xl mb-6">Final Score: {score}</p>
          <button
            onClick={onRestart}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-lg"
          >
            Restart
          </button>
        </div>
      )}

      {/* Mobile Controls */}
      <div className="p-4 flex justify-between items-end pb-8 md:hidden pointer-events-auto">
        <div className="flex gap-4">
          <button
            className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white text-2xl active:bg-white/40"
            onPointerDown={() => onInput('left', true)}
            onPointerUp={() => onInput('left', false)}
            onPointerLeave={() => onInput('left', false)}
          >
            ←
          </button>
          <button
            className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white text-2xl active:bg-white/40"
            onPointerDown={() => onInput('right', true)}
            onPointerUp={() => onInput('right', false)}
            onPointerLeave={() => onInput('right', false)}
          >
            →
          </button>
        </div>
        <button
          className="w-20 h-20 bg-red-500/50 rounded-full flex items-center justify-center text-white font-bold active:bg-red-500/70"
          onClick={onShoot}
        >
          FIRE
        </button>
      </div>
      
      {/* Desktop Instructions */}
      {!gameOver && (
        <div className="hidden md:block absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 text-sm">

        </div>
      )}
    </div>
  );
};

export default Hud;
