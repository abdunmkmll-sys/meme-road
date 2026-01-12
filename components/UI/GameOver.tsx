
import React from 'react';

interface GameOverProps {
  score: number;
  highScore: number;
  tip: string;
  onRetry: () => void;
  onMenu: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ score, highScore, tip, onRetry, onMenu }) => {
  return (
    <div className="absolute inset-0 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700">
      <div className="mb-8">
        <h2 className="text-white/40 font-orbitron text-sm tracking-[0.5em] mb-2 uppercase">Protocol Terminated</h2>
        <h1 className="text-8xl font-orbitron font-black italic tracking-tighter text-red-600 drop-shadow-[0_0_30px_rgba(220,38,38,0.5)]">
          CRASHED
        </h1>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-3xl p-10 w-full max-w-lg mb-12">
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <p className="text-white/40 text-[10px] tracking-widest font-orbitron mb-1">SCORE</p>
            <p className="text-4xl font-orbitron font-black text-white">{score.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-white/40 text-[10px] tracking-widest font-orbitron mb-1">BEST</p>
            <p className="text-4xl font-orbitron font-black text-white">{highScore.toLocaleString()}</p>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-center">
            <p className="text-blue-400 text-xs font-orbitron tracking-widest mb-4">AI DRIVER FEEDBACK</p>
            <p className="text-xl text-white italic font-medium leading-relaxed">
              "{tip || "سق أفضل في المرة الجاية!"}"
            </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button 
          onClick={onRetry}
          className="bg-white text-black py-4 rounded-2xl font-orbitron font-black text-xl hover:scale-105 transition-transform"
        >
          RESTART ENGINE
        </button>
        <button 
          onClick={onMenu}
          className="bg-white/10 hover:bg-white/20 text-white py-4 rounded-2xl font-orbitron tracking-widest text-xs transition-colors"
        >
          RETURN TO BASE
        </button>
      </div>
    </div>
  );
};

export default GameOver;
