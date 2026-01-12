
import React, { useState, useEffect, useCallback } from 'react';
import { GameStatus, GameState, CarStats } from './types';
import { CARS, MAPS, INITIAL_CURRENCY } from './constants';
import GameCanvas from './components/GameCanvas';
import SplashScreen from './components/UI/SplashScreen';
import MainMenu from './components/UI/MainMenu';
import Garage from './components/UI/Garage';
import MapSelection from './components/UI/MapSelection';
import HUD from './components/UI/HUD';
import GameOver from './components/UI/GameOver';
import { getDriverTip } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.SPLASH);
  const [boost, setBoost] = useState(100);
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('nitro_runner_save');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.carStats[parsed.selectedCarId]) {
          parsed.selectedCarId = 'bmw_m5';
        }
        return parsed;
      } catch (e) {
        console.error("Save corrupted, resetting...");
      }
    }
    
    const initialCars: Record<string, CarStats> = {};
    CARS.forEach(c => initialCars[c.id] = c);
    
    return {
      score: 0,
      currency: INITIAL_CURRENCY,
      highScore: 0,
      selectedCarId: 'bmw_m5',
      selectedMapId: 'cyber',
      carStats: initialCars
    };
  });

  const [lastGameData, setLastGameData] = useState<{ score: number; tip: string }>({ score: 0, tip: '' });

  useEffect(() => {
    localStorage.setItem('nitro_runner_save', JSON.stringify(gameState));
  }, [gameState]);

  const handleStartGame = () => {
    setBoost(100);
    setStatus(GameStatus.PLAYING);
  };
  const handleOpenGarage = () => setStatus(GameStatus.GARAGE);
  const handleOpenMapSelect = () => setStatus(GameStatus.MAP_SELECT);
  const handleBackToMenu = () => setStatus(GameStatus.MENU);

  const handleGameOver = async (finalScore: number) => {
    const earnedCurrency = Math.floor(finalScore / 10);
    const newHighScore = Math.max(gameState.highScore, finalScore);
    
    setGameState(prev => ({
      ...prev,
      currency: prev.currency + earnedCurrency,
      highScore: newHighScore
    }));

    setStatus(GameStatus.GAME_OVER);
    
    const car = gameState.carStats[gameState.selectedCarId] || CARS[0];
    const map = MAPS.find(m => m.id === gameState.selectedMapId) || MAPS[0];
    const tip = await getDriverTip(finalScore, map.name, car.name);
    setLastGameData({ score: finalScore, tip });
  };

  const handleUpgrade = (carId: string, statKey: keyof CarStats, cost: number) => {
    if (gameState.currency >= cost) {
      setGameState(prev => {
        const car = { ...prev.carStats[carId] };
        if (typeof car[statKey] === 'number') {
            (car[statKey] as number) += (statKey === 'acceleration' ? 0.02 : 1);
        }
        car.level += 1;
        
        return {
          ...prev,
          currency: prev.currency - cost,
          carStats: { ...prev.carStats, [carId]: car }
        };
      });
      return true;
    }
    return false;
  };

  const handleUnlockCar = (carId: string, cost: number) => {
    if (gameState.currency >= cost) {
      setGameState(prev => ({
        ...prev,
        currency: prev.currency - cost,
        carStats: {
          ...prev.carStats,
          [carId]: { ...prev.carStats[carId], unlocked: true }
        }
      }));
      return true;
    }
    return false;
  };

  const currentCar = gameState.carStats[gameState.selectedCarId] || Object.values(gameState.carStats)[0];
  const currentMap = MAPS.find(m => m.id === gameState.selectedMapId) || MAPS[0];

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden select-none">
      {status === GameStatus.SPLASH && (
        <SplashScreen onFinish={() => setStatus(GameStatus.MENU)} />
      )}

      {status === GameStatus.PLAYING && currentCar && (
        <>
          <GameCanvas 
            carStats={currentCar} 
            mapData={currentMap} 
            onGameOver={handleGameOver}
            onBoostChange={setBoost}
          />
          <HUD currentCar={currentCar} mapName={currentMap.name} currency={gameState.currency} boost={boost} />
        </>
      )}

      {status === GameStatus.MENU && (
        <MainMenu 
          highScore={gameState.highScore} 
          currency={gameState.currency}
          onStart={handleStartGame} 
          onGarage={handleOpenGarage} 
          onMapSelect={handleOpenMapSelect} 
        />
      )}

      {status === GameStatus.GARAGE && (
        <Garage 
          currency={gameState.currency}
          carStats={gameState.carStats}
          selectedCarId={gameState.selectedCarId}
          onSelectCar={(id) => setGameState(prev => ({ ...prev, selectedCarId: id }))}
          onUpgrade={handleUpgrade}
          onUnlock={handleUnlockCar}
          onBack={handleBackToMenu}
        />
      )}

      {status === GameStatus.MAP_SELECT && (
        <MapSelection 
          selectedMapId={gameState.selectedMapId}
          onSelectMap={(id) => setGameState(prev => ({ ...prev, selectedMapId: id }))}
          onBack={handleBackToMenu}
        />
      )}

      {status === GameStatus.GAME_OVER && (
        <GameOver 
          score={lastGameData.score} 
          highScore={gameState.highScore}
          tip={lastGameData.tip}
          onRetry={handleStartGame}
          onMenu={handleBackToMenu}
        />
      )}
    </div>
  );
};

export default App;
