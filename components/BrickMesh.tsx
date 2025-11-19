import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BrickType, BRICK_TYPES, UNIT_SIZE, BRICK_HEIGHT } from '../types';

interface BrickMeshProps {
  type: BrickType;
  color: string;
  opacity?: number;
  transparent?: boolean;
  showEdges?: boolean;
  onClick?: (e: any) => void;
  onPointerMove?: (e: any) => void;
  onPointerOut?: (e: any) => void;
}

const STUD_RADIUS = 0.3 * UNIT_SIZE;
const STUD_HEIGHT = 0.2 * UNIT_SIZE;

export const BrickMesh: React.FC<BrickMeshProps> = ({
  type,
  color,
  opacity = 1,
  transparent = false,
  showEdges = true,
  onClick,
  onPointerMove,
  onPointerOut,
}) => {
  const config = BRICK_TYPES[type];
  const width = config.width * UNIT_SIZE;
  const depth = config.depth * UNIT_SIZE;
  const height = BRICK_HEIGHT;

  // Create geometry for studs
  const studs = useMemo(() => {
    const studArray = [];
    for (let i = 0; i < config.width; i++) {
      for (let j = 0; j < config.depth; j++) {
        // Center stud in the cell
        const x = (i - (config.width - 1) / 2) * UNIT_SIZE;
        const z = (j - (config.depth - 1) / 2) * UNIT_SIZE;
        studArray.push([x, height / 2 + STUD_HEIGHT / 2, z]);
      }
    }
    return studArray;
  }, [config.width, config.depth, height]);

  // Material
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.3,
      metalness: 0.1,
      transparent: transparent,
      opacity: opacity,
    });
  }, [color, transparent, opacity]);

  return (
    <group onClick={onClick} onPointerMove={onPointerMove} onPointerOut={onPointerOut}>
      {/* Main Block Body */}
      <mesh castShadow receiveShadow material={material}>
        <boxGeometry args={[width, height, depth]} />
        {showEdges && (
           <lineSegments>
             <edgesGeometry args={[new THREE.BoxGeometry(width, height, depth)]} />
             <lineBasicMaterial color="black" opacity={0.2} transparent />
           </lineSegments>
        )}
      </mesh>

      {/* Studs */}
      {studs.map((pos, idx) => (
        <mesh
          key={idx}
          position={new THREE.Vector3(pos[0], pos[1], pos[2])}
          castShadow
          receiveShadow
          material={material}
        >
          <cylinderGeometry args={[STUD_RADIUS, STUD_RADIUS, STUD_HEIGHT, 16]} />
        </mesh>
      ))}
      
      {/* Underside Tubes (Simplified Visuals for clear rendering from below) */}
      {/* Not strictly necessary for editor view but adds detail if looking from bottom */}
    </group>
  );
};
