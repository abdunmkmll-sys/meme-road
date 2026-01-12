
import React from 'react';
import { CarStats } from '../../types';

interface HUDProps {
  currentCar: CarStats;
  mapName: string;
  currency: number;
  boost: number;
}

const HUD: React.FC<HUDProps> = ({ currentCar, mapName, currency, boost }) => {
  const triggerPedal = (type: 'gas' | 'brake', active: boolean) => {
    window.dispatchEvent(new CustomEvent('pedal-input', { detail: { type, active } }));
  };

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between font-orbitron select-none">
      <div className="flex justify-between items-start">
        <div className="bg-black/60 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-2xl">
          <p className="text-[10px] text-white/40 uppercase tracking-[0.3em] mb-1">Sector</p>
          <p className="text-xl font-black text-white italic">{mapName.toUpperCase()}</p>
        </div>
        
        <div className="text-right flex flex-col items-end gap-4">
          <div className="bg-black/60 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-2xl inline-block">
            <p className="text-[10px] text-white/40 uppercase tracking-[0.3em] mb-1">Credits</p>
            <p className="text-2xl font-black text-yellow-400">₿ {currency.toLocaleString()}</p>
          </div>

          <div className="bg-black/60 backdrop-blur-xl p-4 rounded-2xl border border-white/10 w-56 shadow-2xl">
            <div className="flex justify-between items-center mb-2">
              <p className="text-[10px] text-cyan-400 font-black tracking-[0.3em]">NITRO CAPACITY</p>
              <p className="text-[10px] text-white/30">SHIFT</p>
            </div>
            <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/10 p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-cyan-600 via-cyan-400 to-white rounded-full transition-all duration-100"
                style={{ width: `${boost}%`, boxShadow: '0 0 15px rgba(34, 211, 238, 0.6)' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pedals for touch/mouse interaction */}
      <div className="absolute bottom-10 right-10 flex gap-6 pointer-events-auto">
        <button 
          onMouseDown={() => triggerPedal('brake', true)}
          onMouseUp={() => triggerPedal('brake', false)}
          onMouseLeave={() => triggerPedal('brake', false)}
          onTouchStart={() => triggerPedal('brake', true)}
          onTouchEnd={() => triggerPedal('brake', false)}
          className="w-24 h-32 bg-red-600/20 border-4 border-red-600/40 rounded-3xl flex flex-col items-center justify-center hover:bg-red-600/40 transition-all active:scale-95"
        >
          <div className="w-12 h-1 bg-red-600 mb-2 rounded-full" />
          <span className="text-[10px] font-black text-red-500 tracking-tighter">BRAKE</span>
        </button>

        <button 
          onMouseDown={() => triggerPedal('gas', true)}
          onMouseUp={() => triggerPedal('gas', false)}
          onMouseLeave={() => triggerPedal('gas', false)}
          onTouchStart={() => triggerPedal('gas', true)}
          onTouchEnd={() => triggerPedal('gas', false)}
          className="w-24 h-40 bg-cyan-600/20 border-4 border-cyan-600/40 rounded-3xl flex flex-col items-center justify-center hover:bg-cyan-600/40 transition-all active:scale-95 translate-y-[-10px]"
        >
          <div className="w-12 h-1 bg-cyan-400 mb-2 rounded-full shadow-[0_0_10px_cyan]" />
          <span className="text-[10px] font-black text-cyan-400 tracking-tighter">GAS</span>
        </button>
      </div>

      <div className="flex justify-center mb-4">
        <div className="bg-black/60 backdrop-blur-xl px-12 py-5 rounded-3xl border-b-4 border-white/20 text-center shadow-2xl">
          <p className="text-[10px] text-white/30 uppercase tracking-[0.4em] mb-1">Active Unit</p>
          <h2 className="text-3xl font-black italic tracking-tighter" style={{ color: currentCar.color, textShadow: `0 0 20px ${currentCar.color}44` }}>
            {currentCar.name.toUpperCase()}
          </h2>
          <div className="flex gap-1.5 mt-3 justify-center">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`h-1.5 w-10 rounded-full transition-colors duration-500 ${i < currentCar.level ? 'bg-white shadow-[0_0_5px_white]' : 'bg-white/5'}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HUD;
