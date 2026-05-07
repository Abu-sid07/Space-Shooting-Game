'use client';

import React from 'react';

interface StartScreenProps {
  onStartGame: () => void;
}

const pseudoRandom = (seed: number): number => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const getStarStyle = (index: number): React.CSSProperties => {
  const left = pseudoRandom(index + 1) * 100;
  const top = pseudoRandom(index + 101) * 100;
  const duration = 2 + pseudoRandom(index + 1001) * 3;

  return {
    left: `${left}%`,
    top: `${top}%`,
    animation: `twinkle ${duration}s infinite`,
  };
};

export default function StartScreen({ onStartGame }: StartScreenProps) {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: `url('/front-page.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Semi-transparent overlay for better text readability */}
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-8 px-6">
        {/* Header */}
        <h1 className="text-5xl md:text-6xl font-extrabold text-center text-cyan-400 drop-shadow-lg animate-pulse">
          SPACE SHOOTING
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-gray-300 text-center drop-shadow-md">
          Defend against the incoming threat
        </p>

        {/* Start Button */}
        <button
          onClick={onStartGame}
          className="mt-8 px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-lg rounded-lg hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-2xl"
        >
          START GAME
        </button>

        {/* Divider */}
        <div className="mt-8 border-t border-cyan-500 w-48 opacity-50"></div>

        {/* Controls Info */}
        <div className="mt-8 text-center text-sm md:text-base text-gray-400">
          <p className="mb-2 font-semibold text-cyan-300">CONTROLS:</p>
          <p>← → or A / D — Move Ship</p>
          <p>SPACE — Shoot</p>
        </div>
      </div>

      {/* Animated stars background effect (optional) */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full opacity-70"
            style={getStarStyle(i)}
          ></div>
        ))}
      </div>

      {/* CSS Animation for twinkling stars */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
