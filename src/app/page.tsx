import Game from "@/app/_components/Game";

/**
 * Home page — Server Component shell.
 *
 * Renders the glassmorphism header and the <Game /> client component.
 */
export default function Home() {
  return (
    <main className="flex flex-col items-center min-h-screen relative">
      {/* Glass Header */}
      <header className="w-full glass-strong sticky top-0 z-40">
        <div className="max-w-xl mx-auto px-4 py-4 flex items-center justify-center gap-3">
          {/* Logo icon */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <span className="text-white font-black text-sm">W</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[0.2em] uppercase bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
            Wordle
          </h1>
        </div>
      </header>

      {/* Game area */}
      <div className="flex-1 flex flex-col items-center w-full max-w-xl px-3 py-6 gap-6">
        <Game />
      </div>

      {/* Subtle footer */}
      <footer className="w-full py-3 text-center text-[11px] text-white/20 tracking-wide">
        Built with Next.js · Tailwind · TypeScript
      </footer>
    </main>
  );
}
