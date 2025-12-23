
import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture, Float, Text, Center } from '@react-three/drei';
import gsap from 'gsap';
import { useStore } from '../store';
import { ScenePhase, GestureType } from '../types';
import { PARTICLE_COUNT, ORNAMENT_COLORS, PHOTO_COUNT } from '../constants';
import { getTreePoint, getNebulaPoint, getPhotoPoint } from '../utils/geometry';

const Photo: React.FC<{ index: number; url: string; active: boolean }> = ({ index, url, active }) => {
  const texture = useTexture(url);
  const meshRef = useRef<THREE.Group>(null);
  const { phase, setTargetPhotoId } = useStore();

  const isHorizontal = texture.image.width > texture.image.height;

  useEffect(() => {
    if (meshRef.current) {
      const targetPos = getPhotoPoint(index, PHOTO_COUNT);
      if (phase === ScenePhase.NEBULA) {
        gsap.to(meshRef.current.position, {
          x: targetPos.x,
          y: targetPos.y,
          z: targetPos.z,
          duration: 2,
          ease: 'power3.out',
          delay: index * 0.05
        });
        gsap.to(meshRef.current.scale, { x: 1, y: 1, z: 1, duration: 1 });
      } else {
        gsap.to(meshRef.current.position, { x: 0, y: 0, z: 0, duration: 1.5 });
        gsap.to(meshRef.current.scale, { x: 0, y: 0, z: 0, duration: 1 });
      }
    }
  }, [phase]);

  return (
    <group ref={meshRef} scale={[0, 0, 0]} onClick={() => setTargetPhotoId(index)}>
      {/* Polaroid Frame */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[2.2, 2.6]} />
        <meshStandardMaterial color="white" />
      </mesh>
      {/* Photo Surface */}
      <mesh rotation={[0, 0, isHorizontal ? Math.PI / 2 : 0]}>
        <planeGeometry args={[2, 2]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
};

const ChristmasTree: React.FC = () => {
  const { phase, setPhase, gesture, targetPhotoId } = useStore();
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const ornamentsRef = useRef<THREE.Group>(null);
  const nebulaGroupRef = useRef<THREE.Group>(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Create particle initial positions
  const basePositions = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => getTreePoint(i, PARTICLE_COUNT));
  }, []);

  const nebulaPositions = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => getNebulaPoint(i, PARTICLE_COUNT));
  }, []);

  // Handle Phase Transitions
  useEffect(() => {
    if (gesture === GestureType.OPEN_PALM && phase === ScenePhase.TREE) {
      setPhase(ScenePhase.BLOOMING);
    }
    if (gesture === GestureType.CLOSED_FIST && phase === ScenePhase.NEBULA) {
      setPhase(ScenePhase.COLLAPSING);
    }
  }, [gesture, phase]);

  useEffect(() => {
    if (phase === ScenePhase.BLOOMING) {
      gsap.to({}, {
        duration: 2,
        onUpdate: function() {
          const progress = this.progress();
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const p1 = basePositions[i];
            const p2 = nebulaPositions[i];
            dummy.position.lerpVectors(p1, p2, progress);
            dummy.updateMatrix();
            particlesRef.current?.setMatrixAt(i, dummy.matrix);
          }
          if (particlesRef.current) particlesRef.current.instanceMatrix.needsUpdate = true;
        },
        onComplete: () => setPhase(ScenePhase.NEBULA)
      });
    } else if (phase === ScenePhase.COLLAPSING) {
      gsap.to({}, {
        duration: 2,
        onUpdate: function() {
          const progress = this.progress();
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const p1 = nebulaPositions[i];
            const p2 = basePositions[i];
            dummy.position.lerpVectors(p1, p2, progress);
            dummy.updateMatrix();
            particlesRef.current?.setMatrixAt(i, dummy.matrix);
          }
          if (particlesRef.current) particlesRef.current.instanceMatrix.needsUpdate = true;
        },
        onComplete: () => setPhase(ScenePhase.TREE)
      });
    }
  }, [phase]);

  // Photo data
  const photoUrls = useMemo(() => 
    Array.from({ length: PHOTO_COUNT }, (_, i) => `https://picsum.photos/400/400?random=${i}`), 
  []);

  // Frame animation for repulsion and idle movement
  useFrame(({ mouse, clock }) => {
    if (!particlesRef.current) return;

    const time = clock.getElapsedTime();

    if (phase === ScenePhase.TREE) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const basePos = basePositions[i];
        
        // Repulsion logic
        const mX = (mouse.x * 10);
        const mY = (mouse.y * 10);
        const dist = Math.sqrt(Math.pow(basePos.x - mX, 2) + Math.pow(basePos.y - mY, 2));
        const repulsion = dist < 2 ? (2 - dist) * 0.5 : 0;
        
        dummy.position.set(
          basePos.x + Math.sin(time + i) * 0.05 + (basePos.x - mX) * repulsion,
          basePos.y + (basePos.y - mY) * repulsion,
          basePos.z + Math.cos(time + i) * 0.05 + (basePos.z - mX) * repulsion
        );
        dummy.scale.setScalar(0.05 + Math.sin(time * 2 + i) * 0.02);
        dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (phase === ScenePhase.NEBULA && nebulaGroupRef.current) {
        // Slowly rotate the whole nebula
        nebulaGroupRef.current.rotation.y += 0.001;
        
        // Gesture-based navigation
        if (gesture === GestureType.OPEN_PALM) {
          nebulaGroupRef.current.rotation.y += 0.01;
        }
    }
  });

  return (
    <group>
      {/* Particles */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <sphereGeometry args={[0.5, 8, 8]} />
        <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={2} transparent opacity={0.8} />
      </instancedMesh>

      {/* Ornaments (Simpler version) */}
      <group ref={ornamentsRef}>
        {phase === ScenePhase.TREE && Array.from({ length: 50 }).map((_, i) => (
          <Float key={i} speed={2} rotationIntensity={1} floatIntensity={1}>
            <mesh position={getTreePoint(i * 100, PARTICLE_COUNT)}>
              <sphereGeometry args={[0.15]} />
              <meshStandardMaterial 
                color={ORNAMENT_COLORS[i % ORNAMENT_COLORS.length]} 
                metalness={0.9} 
                roughness={0.1} 
              />
            </mesh>
          </Float>
        ))}
      </group>

      {/* Top Star */}
      {phase === ScenePhase.TREE && (
        <mesh position={[0, 5.5, 0]}>
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={10} />
          <pointLight intensity={10} color="#fbbf24" distance={5} />
        </mesh>
      )}

      {/* Nebula Photo Wall */}
      <group ref={nebulaGroupRef}>
        {photoUrls.map((url, i) => (
          <Photo key={i} index={i} url={url} active={targetPhotoId === i} />
        ))}
      </group>

      {/* Ground Reflection or Fog */}
      <gridHelper args={[50, 50, 0x111111, 0x050505]} position={[0, -5, 0]} />
    </group>
  );
};

export default ChristmasTree;
