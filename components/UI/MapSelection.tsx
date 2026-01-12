
import React from 'react';
import { MAPS } from '../../constants';

interface MapSelectionProps {
  selectedMapId: string;
  onSelectMap: (id: string) => void;
  onBack: () => void;
}

const MapSelection: React.FC<MapSelectionProps> = ({ selectedMapId, onSelectMap, onBack }) => {
  const mapImages: Record<string, string> = {
    'cyber': 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800',
    'desert': 'https://images.unsplash.com/photo-1509067148464-88ea8467406e?auto=format&fit=crop&q=80&w=800',
    'mountain': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800'
  };

  return (
    <div className="absolute inset-0 bg-[#050505] text-white p-12 flex flex-col font-orbitron overflow-hidden">
      <div className="flex justify-between items-center mb-16">
        <div>
          <h2 className="text-6xl font-black italic tracking-tighter">SELECT ZONE</h2>
          <p className="text-blue-500 text-sm tracking-[0.5em] uppercase font-bold">Deployment Regions</p>
        </div>
        <button onClick={onBack} className="bg-white/5 hover:bg-white/10 border border-white/10 px-12 py-5 rounded-2xl transition-all tracking-[0.3em] font-black italic">BACK</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 flex-1 px-4">
        {MAPS.map(map => (
          <button
            key={map.id}
            onClick={() => onSelectMap(map.id)}
            className={`group relative overflow-hidden rounded-[40px] border-2 transition-all duration-700 ${
              selectedMapId === map.id ? 'border-blue-500 scale-105 shadow-[0_0_80px_rgba(59,130,246,0.3)]' : 'border-white/5 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 hover:scale-[1.02]'
            }`}
          >
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[3000ms] group-hover:scale-125" style={{ backgroundImage: `url(${mapImages[map.id]})` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            
            <div className="absolute inset-0 p-10 flex flex-col justify-end">
              <div className="mb-4 flex items-center gap-3">
                 <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                 <span className="text-blue-400 text-[10px] tracking-widest font-black uppercase">Active Sector</span>
              </div>
              <h3 className="text-4xl font-black mb-3 italic tracking-tighter">{map.name.toUpperCase()}</h3>
              <p className="text-sm text-white/60 font-sans font-medium leading-relaxed max-w-xs">{map.description}</p>
              
              <div className="mt-8 flex gap-3">
                <div className="h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
                  <div className={`h-full bg-blue-500 transition-all duration-1000 ${selectedMapId === map.id ? 'w-full' : 'w-0'}`} />
                </div>
              </div>
            </div>

            {selectedMapId === map.id && (
              <div className="absolute top-8 right-8 bg-blue-500 text-white text-[10px] font-black px-6 py-2 rounded-full shadow-lg">LOCKED IN</div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MapSelection;
