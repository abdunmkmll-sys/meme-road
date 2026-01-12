
import React from 'react';

interface MainMenuProps {
  highScore: number;
  currency: number;
  onStart: () => void;
  onGarage: () => void;
  onMapSelect: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ highScore, currency, onStart, onGarage, onMapSelect }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e]">
      <div className="absolute top-10 left-10 flex flex-col gap-1">
        <span className="text-blue-400 text-xs tracking-[0.3em] font-orbitron">PLAYER BALANCE</span>
        <span className="text-2xl font-black font-orbitron tracking-tighter text-white">₿ {currency.toLocaleString()}</span>
      </div>

      <div className="text-center mb-16 relative">
        <h1 className="text-8xl md:text-9xl font-orbitron font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 drop-shadow-2xl">
          NITRO<br/>RUNNER
        </h1>
        <p className="text-white/40 tracking-[0.5em] mt-4 font-light text-sm">EVOLUTION PROTOCOL</p>
        
        <div className="mt-8 bg-white/5 backdrop-blur-sm px-6 py-2 rounded-full inline-block border border-white/10">
          <span className="text-white/60 text-xs mr-3">TOP SCORE</span>
          <span className="text-white font-orbitron font-bold tracking-widest">{highScore} PTS</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button 
          onClick={onStart}
          className="group relative overflow-hidden bg-white text-black py-4 rounded-xl font-orbitron font-black text-xl hover:scale-105 transition-transform duration-200"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="relative group-hover:text-white transition-colors">INITIALIZE DRIVE</span>
        </button>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={onGarage}
            className="bg-white/10 hover:bg-white/20 border border-white/10 py-3 rounded-xl font-orbitron text-xs tracking-widest transition-colors"
          >
            GARAGE
          </button>
          <button 
            onClick={onMapSelect}
            className="bg-white/10 hover:bg-white/20 border border-white/10 py-3 rounded-xl font-orbitron text-xs tracking-widest transition-colors"
          >
            LEVELS
          </button>
        </div>
      </div>

      <div className="absolute bottom-10 text-white/20 text-[10px] tracking-widest font-orbitron">
        V3.1.2 - GENERATIVE ENGINE ENABLED
      </div>
    </div>
  );
};

export default MainMenu;
