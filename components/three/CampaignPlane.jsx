'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Curved floating poster plane inspired by CodeofSagar & Vadim Carazan.
 * Uses frame-rate-independent damping and zero per-frame allocations.
 */
export function CampaignPlane({
  campaign,
  position,
  rotationY = 0,
  isActive = false,
  onSelect,
  onHover,
}) {
  const meshRef = useRef(null);
  const frameRef = useRef(null);
  const timeRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const texture = useTexture(campaign.image, (loaded) => {
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.anisotropy = 4;
    loaded.needsUpdate = true;
  });

  // Subtle curved cylindrical arc geometry for tactile cinema-reel presence
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(4.4, 3.1, 24, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const curveZ = -0.055 * x * x;
      pos.setZ(i, curveZ);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const frameGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(4.5, 3.2, 24, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const curveZ = -0.055 * x * x - 0.035;
      pos.setZ(i, curveZ);
    }
    return new THREE.EdgesGeometry(geo, 12);
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      frameGeo.dispose();
    };
  }, [geometry, frameGeo]);

  useFrame((_, rawDelta) => {
    const m = meshRef.current;
    if (!m) return;
    const delta = Math.min(rawDelta, 0.05);
    timeRef.current += delta;
    const t = timeRef.current;

    const targetScale = hovered ? 1.07 : isActive ? 1.03 : 1;
    const nextScale = THREE.MathUtils.damp(m.scale.x, targetScale, 8, delta);
    m.scale.set(nextScale, nextScale, 1);

    const floatY = position[1] + Math.sin(t * 0.85 + position[2] * 0.35) * 0.14;
    m.position.y = THREE.MathUtils.damp(m.position.y, floatY, 6, delta);

    const targetRotY = rotationY + (hovered ? 0 : Math.sin(t * 0.45 + position[2]) * 0.045);
    const targetRotX = hovered ? 0 : Math.cos(t * 0.5 + position[2] * 0.3) * 0.025;
    const targetRotZ = hovered ? 0 : Math.sin(t * 0.35 + position[2] * 0.2) * 0.018;

    m.rotation.y = THREE.MathUtils.damp(m.rotation.y, targetRotY, 6, delta);
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, targetRotX, 6, delta);
    m.rotation.z = THREE.MathUtils.damp(m.rotation.z, targetRotZ, 6, delta);

    if (frameRef.current) {
      const targetOpacity = hovered ? 0.95 : isActive ? 0.65 : 0.22;
      frameRef.current.material.opacity = THREE.MathUtils.damp(
        frameRef.current.material.opacity,
        targetOpacity,
        8,
        delta,
      );
    }
  });

  return (
    <group
      ref={meshRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHover?.(campaign);
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
        onHover?.(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(campaign);
      }}
    >
      <mesh geometry={geometry}>
        <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments ref={frameRef} geometry={frameGeo}>
        <lineBasicMaterial color="#ff5a1f" transparent opacity={0.22} />
      </lineSegments>
    </group>
  );
}
