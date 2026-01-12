
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { CarStats, MapData, ObstacleType } from '../types';

interface GameCanvasProps {
  carStats: CarStats;
  mapData: MapData;
  onGameOver: (score: number) => void;
  onBoostChange?: (boost: number) => void;
}

interface ObstacleInstance {
  mesh: THREE.Group;
  lane: number;
  type: ObstacleType;
  speedX: number;
  health: number;
  isDestroyed: boolean;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ carStats, mapData, onGameOver, onBoostChange }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const gameActive = useRef(true);
  const score = useRef(0);
  const distance = useRef(0);
  const worldSpeed = useRef(4);
  const boostAmount = useRef(100);
  const inputState = useRef({ gas: false, brake: false });

  const laneXPositions = [-5, 0, 5];
  const playerState = useRef({ lane: 1, x: 0, y: 0, jumpV: 0 });

  const audioListenerRef = useRef<THREE.AudioListener | null>(null);
  const engineSoundRef = useRef<THREE.PositionalAudio | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const memeImages = [
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&q=80&w=400', 
    'https://images.unsplash.com/photo-1503919919749-6467043511b2?auto=format&fit=crop&q=80&w=400', 
    'https://images.unsplash.com/photo-1542596124-29d01bb722f5?auto=format&fit=crop&q=80&w=400', 
    'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&q=80&w=400', 
    'https://images.unsplash.com/photo-1520206233285-83b5275c1acb?auto=format&fit=crop&q=80&w=400', 
    'https://images.unsplash.com/photo-1534308143481-c55f00be8bd7?auto=format&fit=crop&q=80&w=400', 
    'https://images.unsplash.com/photo-1590086782957-93c06ef21604?auto=format&fit=crop&q=80&w=400'
  ];

  useEffect(() => {
    if (!mountRef.current || !carStats) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mapData.secondaryColor);
    scene.fog = new THREE.Fog(mapData.secondaryColor, 100, 600);

    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1500);
    camera.position.set(0, 7, 20);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ReinhardToneMapping;
    mountRef.current.appendChild(renderer.domElement);

    const listener = new THREE.AudioListener();
    camera.add(listener);
    audioListenerRef.current = listener;
    audioContextRef.current = listener.context;

    const textureLoader = new THREE.TextureLoader();
    const loadedTextures = memeImages.map(url => textureLoader.load(url));

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2);
    sunLight.position.set(30, 60, 40);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const roadGeom = new THREE.PlaneGeometry(24, 10000);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.5, metalness: 0.6 });
    const road = new THREE.Mesh(roadGeom, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);

    const grid = new THREE.GridHelper(10000, 400, mapData.accentColor, 0x111111);
    grid.position.y = 0.08;
    scene.add(grid);

    const carModel = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: carStats.color, metalness: 1, roughness: 0.1 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 5), bodyMat);
    body.position.y = 0.6;
    body.castShadow = true;
    carModel.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 2.5), new THREE.MeshStandardMaterial({ color: 0x000000 }));
    cabin.position.set(0, 1.1, -0.3);
    carModel.add(cabin);
    [[-1.2, 1.7], [1.2, 1.7], [-1.2, -1.7], [1.2, -1.7]].forEach(([x, z]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.6, 16), new THREE.MeshStandardMaterial({ color: 0x050505 }));
      w.rotateZ(Math.PI / 2);
      w.position.set(x, 0.55, z);
      carModel.add(w);
    });
    scene.add(carModel);

    const engineSound = new THREE.PositionalAudio(listener);
    carModel.add(engineSound);
    engineSoundRef.current = engineSound;

    const createProceduralEngine = () => {
      const ctx = listener.context;
      const bufferSize = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      engineSound.setBuffer(buffer);
      engineSound.setLoop(true);
      engineSound.setVolume(0.4);
      engineSound.play();

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      engineSound.getOutput().connect(filter);
      filter.connect(ctx.destination);
    };

    const createCollisionSound = () => {
      const ctx = listener.context;
      if (ctx.state === 'suspended') return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.4);
      g.gain.setValueAtTime(0.5, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    };

    createProceduralEngine();

    const nLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.4, 3), new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.8 }));
    nLeft.rotateX(Math.PI / 2); nLeft.position.set(-0.8, 0.6, 2.5); nLeft.visible = false;
    const nRight = nLeft.clone(); nRight.position.x = 0.8;
    carModel.add(nLeft, nRight);

    const obstacles: ObstacleInstance[] = [];
    
    const createObstacleMesh = (type: ObstacleType): THREE.Group => {
      const g = new THREE.Group();
      
      if (type === 'MEME') {
        const randomTex = loadedTextures[Math.floor(Math.random() * loadedTextures.length)];
        const plane = new THREE.Mesh(
          new THREE.PlaneGeometry(6, 8), 
          new THREE.MeshStandardMaterial({ 
            map: randomTex, 
            side: THREE.DoubleSide,
            emissive: new THREE.Color(0x333333),
            emissiveIntensity: 0.1
          })
        );
        plane.position.y = 4;
        g.add(plane);
        
        const frame = new THREE.Mesh(
          new THREE.PlaneGeometry(6.4, 8.4),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 })
        );
        frame.position.z = -0.05; frame.position.y = 4;
        g.add(frame);
        return g;
      }

      // Map-themed obstacle design
      const mapId = mapData.id;
      
      if (type === 'DESTRUCTIBLE') {
        const size = mapId === 'cyber' ? 3.5 : 4;
        const color = mapId === 'cyber' ? 0x00ffff : mapId === 'desert' ? 0x8b4513 : 0x708090;
        const geom = new THREE.BoxGeometry(size, size, size);
        const mat = new THREE.MeshStandardMaterial({ 
          color, 
          emissive: mapId === 'cyber' ? color : 0x000000,
          emissiveIntensity: 0.5,
          roughness: 0.2
        });
        const box = new THREE.Mesh(geom, mat);
        box.position.y = size / 2;
        g.add(box);
        
        if (mapId === 'cyber') {
          const wire = new THREE.Mesh(new THREE.BoxGeometry(size + 0.2, size + 0.2, size + 0.2), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.2 }));
          wire.position.y = size / 2;
          g.add(wire);
        }
      } else if (type === 'MOVING') {
        if (mapId === 'cyber') {
          // Floating plasma orb
          const orb = new THREE.Mesh(new THREE.SphereGeometry(2, 32, 32), new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0xff00ff, emissiveIntensity: 1 }));
          orb.position.y = 3;
          g.add(orb);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.1, 16, 100), new THREE.MeshBasicMaterial({ color: 0x00ffff }));
          ring.rotation.x = Math.PI / 2;
          ring.position.y = 3;
          g.add(ring);
        } else if (mapId === 'desert') {
          // Tumbleweed or rolling rock
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5), new THREE.MeshStandardMaterial({ color: 0xd2b48c }));
          rock.position.y = 2.5;
          g.add(rock);
        } else {
          // Rolling snowball/boulder
          const boulder = new THREE.Mesh(new THREE.IcosahedronGeometry(2.5, 1), new THREE.MeshStandardMaterial({ color: 0xe0e0e0 }));
          boulder.position.y = 2.5;
          g.add(boulder);
        }
      } else { // STATIC
        if (mapId === 'cyber') {
          // Neon Pillar
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 15, 6), new THREE.MeshStandardMaterial({ color: 0x111111 }));
          pillar.position.y = 7.5;
          g.add(pillar);
          const neon = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 15, 6), new THREE.MeshBasicMaterial({ color: mapData.accentColor, wireframe: true }));
          neon.position.y = 7.5;
          g.add(neon);
        } else if (mapId === 'desert') {
          // Cactus or Rock Spike
          const rock = new THREE.Mesh(new THREE.ConeGeometry(2, 8, 4), new THREE.MeshStandardMaterial({ color: 0x556b2f }));
          rock.position.y = 4;
          g.add(rock);
        } else {
          // Mountain Crag
          const crag = new THREE.Mesh(new THREE.TetrahedronGeometry(5), new THREE.MeshStandardMaterial({ color: 0x4a4a4a }));
          crag.position.y = 2.5;
          crag.rotation.set(Math.random(), Math.random(), Math.random());
          g.add(crag);
        }
      }
      return g;
    };

    const spawnObstacle = () => {
      const types: ObstacleType[] = ['MEME', 'STATIC', 'MOVING', 'DESTRUCTIBLE'];
      const chance = Math.random();
      
      // Pattern Spawning
      if (chance < 0.2) {
        // Double lane block
        const lane1 = Math.floor(Math.random() * 3);
        const lane2 = (lane1 + 1) % 3;
        [lane1, lane2].forEach(lIdx => {
          const type = types[Math.floor(Math.random() * types.length)];
          const mesh = createObstacleMesh(type);
          mesh.position.set(laneXPositions[lIdx], 0, -650);
          scene.add(mesh);
          obstacles.push({ mesh, lane: lIdx, type, speedX: type === 'MOVING' ? 3.5 : 0, health: 1, isDestroyed: false });
        });
      } else {
        const type = types[Math.floor(Math.random() * types.length)];
        const mesh = createObstacleMesh(type);
        const lIdx = Math.floor(Math.random() * 3);
        mesh.position.set(laneXPositions[lIdx], 0, -600);
        scene.add(mesh);
        obstacles.push({ mesh, lane: lIdx, type, speedX: type === 'MOVING' ? 4 : 0, health: 1, isDestroyed: false });
      }
    };

    const clock = new THREE.Clock();
    const animate = () => {
      if (!gameActive.current) return;
      const dt = Math.min(clock.getDelta(), 0.1);

      let targetSpeed = carStats.maxSpeed * 0.45; 
      if (inputState.current.gas && boostAmount.current > 0) {
        targetSpeed = carStats.maxSpeed * 1.1; 
        boostAmount.current -= 50 * dt;
        nLeft.visible = true; nRight.visible = true;
        camera.fov = THREE.MathUtils.lerp(camera.fov, 90, 0.1);
      } else if (inputState.current.brake) {
        targetSpeed = carStats.maxSpeed * 0.02; 
        nLeft.visible = false; nRight.visible = false;
        camera.fov = THREE.MathUtils.lerp(camera.fov, 65, 0.1);
      } else {
        boostAmount.current = Math.min(100, boostAmount.current + 20 * dt);
        nLeft.visible = false; nRight.visible = false;
        camera.fov = THREE.MathUtils.lerp(camera.fov, 75, 0.1);
      }

      if (engineSoundRef.current) {
        const speedFactor = worldSpeed.current / 15;
        engineSoundRef.current.setPlaybackRate(0.5 + speedFactor);
        engineSoundRef.current.setVolume(0.3 + speedFactor * 0.4);
      }

      camera.updateProjectionMatrix();
      if (onBoostChange) onBoostChange(boostAmount.current);

      worldSpeed.current += (targetSpeed - worldSpeed.current) * 2.5 * dt;
      playerState.current.x += (laneXPositions[playerState.current.lane] - playerState.current.x) * carStats.laneChangeSpeed * dt;
      
      if (playerState.current.y > 0 || playerState.current.jumpV > 0) {
        playerState.current.y += playerState.current.jumpV;
        playerState.current.jumpV -= 0.04;
        if (playerState.current.y < 0) { playerState.current.y = 0; playerState.current.jumpV = 0; }
      }

      carModel.position.set(playerState.current.x, playerState.current.y, 0);
      camera.position.x += (playerState.current.x * 0.12 - camera.position.x) * 0.1;
      camera.position.z = 25 + (worldSpeed.current * 0.05); 
      camera.lookAt(playerState.current.x, 2, -30);

      distance.current += worldSpeed.current * dt;
      score.current = Math.floor(distance.current * 2.5);

      if (Math.random() < 0.02 + worldSpeed.current * 0.0005) spawnObstacle();

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        if (obs.isDestroyed) {
          obs.mesh.position.y += 20 * dt; obs.mesh.rotation.x += 10 * dt;
          if (obs.mesh.position.y > 50) { scene.remove(obs.mesh); obstacles.splice(i, 1); }
          continue;
        }

        obs.mesh.position.z += worldSpeed.current * 30 * dt; 
        
        if (obs.type === 'MOVING') {
          obs.mesh.position.x += obs.speedX * dt * 4;
          if (Math.abs(obs.mesh.position.x) > 12) obs.speedX *= -1;
          obs.mesh.rotation.y += 5 * dt;
          obs.mesh.rotation.x += 2 * dt;
        }
        
        if (obs.type === 'MEME') {
          obs.mesh.lookAt(camera.position.x, 4, camera.position.z);
        } else if (obs.type === 'DESTRUCTIBLE' || obs.type === 'STATIC') {
            obs.mesh.rotation.y += 1 * dt;
        }
        
        const dZ = Math.abs(obs.mesh.position.z - carModel.position.z);
        const dX = Math.abs(obs.mesh.position.x - carModel.position.x);
        if (dZ < 4.5 && dX < 3.5 && playerState.current.y < 4.5) {
          if (obs.type === 'DESTRUCTIBLE' && inputState.current.gas) {
            obs.isDestroyed = true; 
            score.current += 3000;
            createCollisionSound();
          } else {
            gameActive.current = false; 
            createCollisionSound();
            onGameOver(score.current);
          }
        }
        if (obs.mesh.position.z > 80) { scene.remove(obs.mesh); obstacles.splice(i, 1); }
      }

      grid.position.z = (distance.current * 30) % 15;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    const handleInput = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') playerState.current.lane = Math.max(0, playerState.current.lane - 1);
      if (e.key === 'ArrowRight' || e.key === 'd') playerState.current.lane = Math.min(2, playerState.current.lane + 1);
      if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') && playerState.current.y === 0) playerState.current.jumpV = carStats.jumpForce / 16;
      if (e.shiftKey) inputState.current.gas = true;
      if (e.key === 'ArrowDown' || e.key === 's') inputState.current.brake = true;
    };
    const handleUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') inputState.current.gas = false;
      if (e.key === 'ArrowDown' || e.key === 's') inputState.current.brake = false;
    };
    const handlePedal = (e: any) => {
        const { type, active } = e.detail;
        if (type === 'gas') inputState.current.gas = active;
        if (type === 'brake') inputState.current.brake = active;
    };

    window.addEventListener('keydown', handleInput);
    window.addEventListener('keyup', handleUp);
    window.addEventListener('pedal-input', handlePedal);

    return () => {
      window.removeEventListener('keydown', handleInput);
      window.removeEventListener('keyup', handleUp);
      window.removeEventListener('pedal-input', handlePedal);
      if (mountRef.current) mountRef.current.removeChild(renderer.domElement);
      renderer.dispose();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, [carStats, mapData, onGameOver]);

  return <div ref={mountRef} className="w-full h-full cursor-none bg-black" />;
};

export default GameCanvas;
