'use client';

import { useState } from 'react';
import GameCanvas from "../components/GameCanvas";
import StartScreen from "../components/StartScreen";

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false);

  const handleStartGame = () => {
    setGameStarted(true);
  };

  return (
    <main className="flex h-screen w-screen flex-col items-center justify-center bg-zinc-900 overflow-hidden">
      {/* Mobile container simulation */}
      <div className="w-full h-full max-w-md relative shadow-2xl bg-black border-x border-zinc-800">
        {!gameStarted ? (
          <StartScreen onStartGame={handleStartGame} />
        ) : (
          <GameCanvas />
        )}
      </div>
    </main>
  );
}
