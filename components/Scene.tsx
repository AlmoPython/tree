
import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Environment, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import ChristmasTree from './ChristmasTree';
import { useStore } from '../store';
import { ScenePhase } from '../types';

const CameraController = () => {
  const { phase, targetPhotoId } = useStore();
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (phase === ScenePhase.NEBULA && targetPhotoId !== null) {
      // Logic for focusing on a specific photo would go here
      // For now, let's just move camera closer
      gsap.to(camera.position, { x: 0, y: 0, z: 20, duration: 2, ease: 'power3.inOut' });
    } else if (phase === ScenePhase.NEBULA) {
      gsap.to(camera.position, { x: 0, y: 10, z: 30, duration: 2, ease: 'power3.inOut' });
    } else {
      gsap.to(camera.position, { x: 15, y: 5, z: 15, duration: 2, ease: 'power3.inOut' });
    }
  }, [phase, targetPhotoId]);

  return <OrbitControls ref={controlsRef} enablePan={false} maxDistance={50} minDistance={5} />;
};

const Scene: React.FC = () => {
  return (
    <div className="w-full h-screen">
      <Canvas shadows>
        <color attach="background" args={['#000000']} />
        
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[15, 5, 15]} fov={50} />
          <CameraController />

          {/* Environment & Lighting */}
          <Environment preset="city" />
          <ambientLight intensity={0.2} />
          
          <pointLight 
            position={[10, 10, 10]} 
            intensity={2} 
            color="#ffcf99" 
            castShadow 
          />
          <pointLight 
            position={[-10, 5, -10]} 
            intensity={1} 
            color="#99ccff" 
          />
          <spotLight 
            position={[0, 20, 0]} 
            angle={0.3} 
            penumbra={1} 
            intensity={5} 
            color="#ffffff" 
          />

          {/* Atmosphere */}
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Sparkles count={200} scale={20} size={2} speed={0.4} color="#ffd700" />

          {/* Core Content */}
          <ChristmasTree />

          {/* Post Processing */}
          <EffectComposer disableNormalPass>
            <Bloom 
              luminanceThreshold={1} 
              mipmapBlur 
              intensity={1.5} 
              radius={0.4} 
            />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
            <Noise opacity={0.05} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Scene;
