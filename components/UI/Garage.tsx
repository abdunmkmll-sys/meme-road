
import React, { useState, useEffect } from 'react';
import { CarStats } from '../../types';
import { getCarInfo } from '../../services/geminiService';

interface GarageProps {
  currency: number;
  carStats: Record<string, CarStats>;
  selectedCarId: string;
  onSelectCar: (id: string) => void;
  onUpgrade: (carId: string, statKey: keyof CarStats, cost: number) => boolean;
  onUnlock: (carId: string, cost: number) => boolean;
  onBack: () => void;
}

const Garage: React.FC<GarageProps> = ({ 
  currency, carStats, selectedCarId, onSelectCar, onUpgrade, onUnlock, onBack 
}) => {
  const cars = Object.values(carStats);
  const selectedCar = carStats[selectedCarId];
  const [carInfo, setCarInfo] = useState<{ text: string, links: any[] } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInfo = async () => {
      setLoading(true);
      const info = await getCarInfo(selectedCar.name);
      setCarInfo(info);
      setLoading(false);
    };
    fetchInfo();
  }, [selectedCarId]);

  const getUpgradeCost = (level: number) => 1000 * level;

  // Real-world image mappings (Unsplash high quality car photography)
  const carImages: Record<string, string> = {
    'bmw_m5': 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800',
    'lamborghini_aventador': 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=800',
    'ferrari_sf90': 'https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&q=80&w=800',
    'mercedes_amg_one': 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=800',
    'bugatti_chiron': 'https://images.unsplash.com/photo-1566274360936-692e1ec05907?auto=format&fit=crop&q=80&w=800'
  };

  return (
    <div className="absolute inset-0 bg-[#050505] text-white p-6 md:p-10 flex flex-col font-orbitron overflow-hidden">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-black italic tracking-tighter">ELITE GARAGE</h2>
          <p className="text-white/40 text-xs tracking-widest uppercase">World-Class Machines</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-white/40 tracking-widest">BALANCE</p>
            <p className="text-2xl font-bold text-yellow-400">₿ {currency.toLocaleString()}</p>
          </div>
          <button onClick={onBack} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-colors">EXIT</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-8 overflow-hidden">
        {/* Car List */}
        <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto lg:w-80 pb-4 lg:pb-0 scrollbar-hide">
          {cars.map(car => (
            <button
              key={car.id}
              onClick={() => onSelectCar(car.id)}
              className={`relative flex-shrink-0 lg:flex-shrink p-4 rounded-2xl border-2 transition-all text-left w-64 lg:w-full ${
                selectedCarId === car.id ? 'border-white bg-white/10' : 'border-white/5 bg-white/5 opacity-60'
              }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold truncate max-w-[120px]">{car.name}</h3>
                  <p className="text-[10px] text-white/40">LEVEL {car.level}</p>
                </div>
                <div className="w-8 h-8 rounded-full border border-white/20 overflow-hidden">
                   <img src={carImages[car.id]} alt={car.name} className="w-full h-full object-cover" />
                </div>
              </div>
              {!car.unlocked && (
                <div className="mt-3 flex justify-between items-center">
                   <span className="text-yellow-400 font-bold text-xs">₿ {car.cost}</span>
                   <button 
                    onClick={(e) => { e.stopPropagation(); onUnlock(car.id, car.cost); }}
                    className="bg-white text-black px-3 py-1 rounded text-[9px] font-black"
                   >UNLOCK</button>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Details & Info */}
        <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 overflow-y-auto">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <img 
                src={carImages[selectedCarId]} 
                alt={selectedCar.name} 
                className="w-full h-64 md:h-80 object-cover rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10"
              />
              <div className="mt-6">
                <h3 className="text-4xl font-black italic tracking-tighter mb-4" style={{ color: selectedCar.color }}>
                  {selectedCar.name.toUpperCase()}
                </h3>
                
                {selectedCar.unlocked ? (
                  <div className="grid grid-cols-2 gap-4">
                    <StatUpgrade label="MAX SPEED" value={selectedCar.maxSpeed.toFixed(1)} cost={getUpgradeCost(selectedCar.level)} onUpgrade={() => onUpgrade(selectedCar.id, 'maxSpeed', getUpgradeCost(selectedCar.level))} canAfford={currency >= getUpgradeCost(selectedCar.level)} />
                    <StatUpgrade label="ACCEL" value={selectedCar.acceleration.toFixed(2)} cost={getUpgradeCost(selectedCar.level)} onUpgrade={() => onUpgrade(selectedCar.id, 'acceleration', getUpgradeCost(selectedCar.level))} canAfford={currency >= getUpgradeCost(selectedCar.level)} />
                  </div>
                ) : (
                  <div className="bg-yellow-400/10 border border-yellow-400/20 p-6 rounded-2xl text-center">
                    <p className="text-yellow-400 text-sm font-bold">LOCKED: ₿ {selectedCar.cost}</p>
                    <button onClick={() => onUnlock(selectedCar.id, selectedCar.cost)} className="mt-4 bg-yellow-400 text-black px-8 py-2 rounded-full font-black text-xs hover:scale-105 transition-transform">PURCHASE NOW</button>
                  </div>
                )}
              </div>
            </div>

            <div className="md:w-1/3 bg-black/40 p-6 rounded-2xl border border-white/5">
              <h4 className="text-blue-400 text-[10px] tracking-widest font-black mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                REAL-WORLD SPECS
              </h4>
              {loading ? (
                <div className="animate-pulse flex flex-col gap-4">
                  <div className="h-4 bg-white/10 rounded w-full" />
                  <div className="h-4 bg-white/10 rounded w-3/4" />
                  <div className="h-4 bg-white/10 rounded w-5/6" />
                </div>
              ) : (
                <div className="font-sans text-sm text-white/80 leading-relaxed whitespace-pre-line">
                  {carInfo?.text}
                  {carInfo?.links && carInfo.links.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-white/10">
                      <p className="text-[10px] text-white/40 mb-2 font-orbitron uppercase">Sources:</p>
                      {carInfo.links.map((link, idx) => (
                        <a key={idx} href={link.uri} target="_blank" rel="noopener noreferrer" className="block text-blue-400 hover:underline text-[11px] truncate mb-1">
                          • {link.title || link.uri}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatUpgrade: React.FC<{ label: string, value: string, cost: number, onUpgrade: () => void, canAfford: boolean }> = ({ label, value, cost, onUpgrade, canAfford }) => (
  <div className="bg-black/40 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
    <div>
      <p className="text-[10px] text-white/40 tracking-[0.2em] mb-1">{label}</p>
      <p className="text-xl font-black">{value}</p>
    </div>
    <button 
      onClick={onUpgrade}
      disabled={!canAfford}
      className={`mt-4 w-full py-2 rounded-lg font-bold flex justify-between px-4 text-[10px] transition-all ${
        canAfford ? 'bg-white text-black hover:scale-105' : 'bg-white/5 text-white/10 cursor-not-allowed'
      }`}
    >
      <span>UPGRADE</span>
      <span>₿ {cost}</span>
    </button>
  </div>
);

export default Garage;
