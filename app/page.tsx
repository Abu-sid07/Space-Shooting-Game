import GameCanvas from "../components/GameCanvas";

export default function Home() {
  return (
    <main className="flex h-screen w-screen flex-col items-center justify-center bg-zinc-900 overflow-hidden">
      {/* Mobile container simulation */}
      <div className="w-full h-full max-w-md relative shadow-2xl bg-black border-x border-zinc-800">
        <GameCanvas />
      </div>
    </main>
  );
}
