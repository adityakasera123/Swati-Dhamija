'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '@/components/providers/ThemeProvider';
import { CampaignPlane } from './CampaignPlane';

const Z_SPACING = 6.2;

function buildSlots(count) {
  return Array.from({ length: count }, (_, idx) => {
    const side = idx % 2 === 0 ? -1 : 1;
    const x = side * (idx === 0 ? 1.65 : 2.05 + (idx % 3) * 0.35);
    const y = -0.25 + ((idx % 3) - 1) * 0.48;
    const z = -idx * Z_SPACING;
    const rotY = -side * 0.22;
    return { position: [x, y, z], rotationY: rotY };
  });
}

function FlightRig({ campaigns, progressRef, activeIdx, onActiveChange, onSelect, onHover }) {
  const lastActiveRef = useRef(-1);
  const lastProgressRef = useRef(0);
  const bankRef = useRef(0);
  const currentLookRef = useRef(new THREE.Vector3(0, 0, -5));

  const slots = useMemo(() => buildSlots(campaigns.length), [campaigns.length]);
  const maxZ = Math.max(0, (campaigns.length - 1) * Z_SPACING);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const cam = state.camera;
    const p = Math.max(0, Math.min(1, progressRef.current || 0));
    const pVel = (p - lastProgressRef.current) / Math.max(0.008, delta);
    lastProgressRef.current = p;

    const camZ = 5.0 - p * (maxZ + 0.8);

    // Smoothly weave camera toward whichever campaign slot we are passing
    const floatIdx = p * Math.max(0, campaigns.length - 1);
    const i0 = Math.floor(floatIdx);
    const i1 = Math.min(campaigns.length - 1, i0 + 1);
    const frac = floatIdx - i0;
    const smoothFrac = frac * frac * (3 - 2 * frac);

    const slotX = slots.length
      ? THREE.MathUtils.lerp(slots[i0].position[0], slots[i1].position[0], smoothFrac)
      : 0;
    const slotY = slots.length
      ? THREE.MathUtils.lerp(slots[i0].position[1], slots[i1].position[1], smoothFrac)
      : 0;

    // Subtle pointer parallax + scroll momentum banking
    const px = state.pointer.x * 0.55;
    const py = state.pointer.y * 0.35;

    const targetX = slotX * 0.48 + px;
    const targetY = slotY * 0.4 + py;

    cam.position.set(
      THREE.MathUtils.damp(cam.position.x, targetX, 6.2, delta),
      THREE.MathUtils.damp(cam.position.y, targetY, 6.2, delta),
      THREE.MathUtils.damp(cam.position.z, camZ, 8.5, delta),
    );

    const look = currentLookRef.current;
    look.set(
      THREE.MathUtils.damp(look.x, slotX * 0.62, 6.2, delta),
      THREE.MathUtils.damp(look.y, slotY * 0.5, 6.2, delta),
      cam.position.z - 7.8,
    );
    cam.lookAt(look);

    const targetBank = Math.max(-0.045, Math.min(0.045, -pVel * 0.08));
    bankRef.current = THREE.MathUtils.damp(bankRef.current, targetBank, 6, delta);
    cam.rotateZ(bankRef.current);

    const nextActive = Math.max(
      0,
      Math.min(campaigns.length - 1, Math.round(floatIdx)),
    );
    if (nextActive !== lastActiveRef.current) {
      lastActiveRef.current = nextActive;
      onActiveChange?.(nextActive);
    }
  });

  return (
    <group>
      {campaigns.map((campaign, idx) => (
        <CampaignPlane
          key={campaign.id}
          campaign={campaign}
          position={slots[idx].position}
          rotationY={slots[idx].rotationY}
          isActive={idx === activeIdx}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}
    </group>
  );
}

/** Atmospheric depth motes reinforcing the feeling of flying through work */
function DepthMotes({ isLight, count = 200 }) {
  const pointsRef = useRef(null);
  const timeRef = useRef(0);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const rand = (seed) => {
      const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand(i * 3 + 1) - 0.5) * 28;
      positions[i * 3 + 1] = (rand(i * 3 + 2) - 0.5) * 14;
      positions[i * 3 + 2] = -rand(i * 3 + 3) * 52 + 8;
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [count]);

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  useFrame((_, rawDelta) => {
    if (!pointsRef.current) return;
    timeRef.current += Math.min(rawDelta, 0.05);
    const t = timeRef.current;
    pointsRef.current.rotation.z = t * 0.025;
    pointsRef.current.position.y = Math.sin(t * 0.35) * 0.25;
  });

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        size={0.085}
        color={isLight ? '#121214' : '#f2efe8'}
        transparent
        opacity={isLight ? 0.24 : 0.38}
        depthWrite={false}
      />
    </points>
  );
}

export default function CampaignFlightCanvas({
  campaigns,
  progressRef,
  activeIdx,
  onActiveChange,
  onSelect,
  onHover,
}) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const fogColor = isLight ? '#f4f0e8' : '#0a0a0b';

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.0], fov: 46, near: 0.1, far: 90 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
      aria-label="3D floating campaign poster flight"
    >
      <fog attach="fog" args={[fogColor, 13, 38]} />
      <Suspense fallback={null}>
        <DepthMotes isLight={isLight} />
        <FlightRig
          campaigns={campaigns}
          progressRef={progressRef}
          activeIdx={activeIdx}
          onActiveChange={onActiveChange}
          onSelect={onSelect}
          onHover={onHover}
        />
      </Suspense>
    </Canvas>
  );
}
