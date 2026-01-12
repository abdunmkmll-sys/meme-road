
import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // إطالة الوقت ليكون الإنترو أكثر سينمائية
    const timer = setTimeout(() => setFadeOut(true), 5200);
    const finishTimer = setTimeout(onFinish, 6000);
    return () => {
      clearTimeout(timer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className={`absolute inset-0 bg-[#020202] flex flex-col items-center justify-center transition-opacity duration-1000 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
      <div className="relative group">
        {/* Cinematic Background Glow */}
        <div className="absolute -inset-40 bg-blue-900/20 rounded-full blur-[120px] animate-pulse"></div>
        
        <div className="relative flex flex-col items-center">
          {/* Al-Muhashish Logo Image */}
          <div className="w-72 h-72 md:w-96 md:h-96 rounded-[50px] border-2 border-white/10 overflow-hidden mb-12 shadow-[0_0_100px_rgba(59,130,246,0.15)] bg-zinc-900 p-2">
             <div className="w-full h-full rounded-[40px] overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&q=80&w=800" 
                  alt="Al-Muhashish Logo" 
                  className="w-full h-full object-cover brightness-110 contrast-125 transition-transform duration-[6s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                
                {/* Visual Label for Intro */}
                <div className="absolute top-10 right-[-10px] rotate-12 bg-white px-10 py-3 rounded-2xl shadow-2xl">
                   <span className="text-black font-black text-3xl font-sans tracking-tighter">المحشش</span>
                </div>
             </div>
          </div>

          <div className="text-center font-orbitron">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="h-[2px] w-24 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
              <p className="text-blue-400 text-xs tracking-[1em] uppercase font-black">
                MADE BY / صُنع بواسطة
              </p>
              <div className="h-[2px] w-24 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
            </div>
            
            <h2 className="text-6xl md:text-8xl font-black italic tracking-tighter text-white">
              المحشش <span className="text-blue-500">STUDIOS</span>
            </h2>
            <p className="text-white/10 text-[10px] tracking-[2em] mt-4 font-light">LEGACY PROTOCOL V3</p>
          </div>
        </div>
      </div>
      
      {/* Dynamic Loading Bar Adjusted to 5.5s */}
      <div className="absolute bottom-20 w-64 h-1 bg-white/5 rounded-full overflow-hidden">
        <div className="h-full bg-blue-500 animate-[load_5.5s_ease-in-out_forwards]" />
      </div>

      <style>{`
        @keyframes load {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
