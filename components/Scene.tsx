import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, SoftShadows, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { BrickData, BrickType, BRICK_TYPES, UNIT_SIZE, BRICK_HEIGHT } from '../types';
import { BrickMesh } from './BrickMesh';

interface SceneProps {
  bricks: BrickData[];
  currentType: BrickType;
  currentColor: string;
  rotation: number; // 0 or 1
  tool: 'place' | 'delete' | 'paint';
  onAddBrick: (brick: BrickData) => void;
  onRemoveBrick: (id: string) => void;
  onPaintBrick: (id: string) => void;
}

interface PreviewGhostProps {
  pos: [number, number, number];
  type: BrickType;
  rotation: number;
  color: string;
  visible: boolean;
}

const PreviewGhost: React.FC<PreviewGhostProps> = ({ 
  pos, 
  type, 
  rotation, 
  color, 
  visible 
}) => {
  if (!visible) return null;
  
  const config = BRICK_TYPES[type];
  const effectiveWidth = rotation % 2 === 0 ? config.width : config.depth;
  const effectiveDepth = rotation % 2 === 0 ? config.depth : config.width;

  // Calculate center position from grid coordinate (bottom-left corner logic)
  const px = (pos[0] + effectiveWidth / 2) * UNIT_SIZE;
  const py = (pos[1]) * BRICK_HEIGHT + BRICK_HEIGHT / 2; // Center of brick Y
  const pz = (pos[2] + effectiveDepth / 2) * UNIT_SIZE;

  return (
    <group position={[px, py, pz]} rotation={[0, rotation * Math.PI / 2, 0]}>
      <BrickMesh 
        type={type} 
        color={color} 
        opacity={0.6} 
        transparent 
        showEdges={false} 
      />
    </group>
  );
};

interface PlacedBrickProps {
  data: BrickData;
  onClick: (e: any) => void;
  onHover: (e: any) => void;
}

const PlacedBrick: React.FC<PlacedBrickProps> = ({ 
  data, 
  onClick,
  onHover
}) => {
  const config = BRICK_TYPES[data.type];
  const effectiveWidth = data.rotation % 2 === 0 ? config.width : config.depth;
  const effectiveDepth = data.rotation % 2 === 0 ? config.depth : config.width;

  const px = (data.position[0] + effectiveWidth / 2) * UNIT_SIZE;
  const py = (data.position[1]) * BRICK_HEIGHT + BRICK_HEIGHT / 2;
  const pz = (data.position[2] + effectiveDepth / 2) * UNIT_SIZE;

  return (
    <group position={[px, py, pz]} rotation={[0, data.rotation * Math.PI / 2, 0]}>
      <BrickMesh 
        type={data.type} 
        color={data.color} 
        onClick={onClick}
        onPointerMove={onHover}
      />
    </group>
  );
};

// Plane that catches mouse events for placing on the floor
const BasePlate = ({ onMove, onClick }: { onMove: (e: any) => void, onClick: (e: any) => void }) => (
  <mesh 
    rotation={[-Math.PI / 2, 0, 0]} 
    position={[0, -0.01, 0]} 
    receiveShadow
    onPointerMove={onMove}
    onClick={onClick}
  >
    <planeGeometry args={[100, 100]} />
    <meshStandardMaterial color="#222" transparent opacity={0.5} />
  </mesh>
);

const SceneContent: React.FC<SceneProps> = ({
  bricks,
  currentType,
  currentColor,
  rotation,
  tool,
  onAddBrick,
  onRemoveBrick,
  onPaintBrick
}) => {
  const [ghostPos, setGhostPos] = useState<[number, number, number]>([0, 0, 0]);
  const [isGhostVisible, setIsGhostVisible] = useState(false);
  const { camera } = useThree();

  // Helper to map world point to grid coords
  const getGridPos = (point: THREE.Vector3, normal: THREE.Vector3, isBrick: boolean): [number, number, number] => {
    const config = BRICK_TYPES[currentType];
    const w = rotation % 2 === 0 ? config.width : config.depth;
    const d = rotation % 2 === 0 ? config.depth : config.width;

    // Base grid snapped position
    let gx = Math.floor(point.x / UNIT_SIZE);
    let gz = Math.floor(point.z / UNIT_SIZE);
    let gy = Math.floor(point.y / BRICK_HEIGHT);

    // Adjust based on normal if we hit another brick
    if (isBrick) {
      // If hitting top face, go up
      if (normal.y > 0.5) {
         // We are already at the integer height of the brick, so adding should put us on top
         // point.y is exactly at the surface.
         // e.g. height is 1.2. surface is 1.2. gy = 1.
      } else if (normal.y < -0.5) {
        gy -= 1;
      } else if (normal.x > 0.5) {
        gx += 0; // The point is on the face, standard floor logic handles side?
        // It's tricky. Simpler: use the point + small offset * normal
      }
    }

    // Robust method: Point + Normal * epsilon
    const target = point.clone().add(normal.clone().multiplyScalar(0.1));
    gx = Math.floor(target.x / UNIT_SIZE);
    gz = Math.floor(target.z / UNIT_SIZE);
    gy = Math.floor(Math.max(0, target.y / BRICK_HEIGHT));

    // Now we have the coordinate for a 1x1 block. 
    // If we are placing a larger block, we want to center it around this point or align corner?
    // Let's align the corner to the grid line such that the mouse is roughly in the center of the new block.
    // Offset by half dimension
    gx = Math.round(target.x / UNIT_SIZE - w / 2);
    gz = Math.round(target.z / UNIT_SIZE - d / 2);

    return [gx, gy, gz];
  };

  const handlePointerMove = (e: any) => {
    e.stopPropagation();
    if (tool !== 'place') {
      setIsGhostVisible(false);
      return;
    }
    
    // If we hit a brick or the floor
    const normal = e.face.normal;
    const point = e.point;
    const isBrick = e.object.type !== 'Mesh' || e.object.geometry.type !== 'PlaneGeometry'; // Simple check
    
    const [gx, gy, gz] = getGridPos(point, normal, isBrick);
    
    setGhostPos([gx, gy, gz]);
    setIsGhostVisible(true);
  };

  const handleClick = (e: any) => {
    if (e.delta > 10) return; // Ignore drags
    e.stopPropagation();

    if (tool === 'place') {
      onAddBrick({
        id: crypto.randomUUID(),
        type: currentType,
        color: currentColor,
        rotation: rotation,
        position: ghostPos
      });
    } else if (tool === 'delete') {
      // Traverse up to find the group with the ID (which is not here directly, we need to identify the brick)
      // Actually we can just pass the handler to PlacedBrick which closes over the data.id
    }
  };

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight 
        position={[10, 20, 10]} 
        intensity={1.5} 
        castShadow 
        shadow-mapSize={[2048, 2048]}
      >
        <orthographicCamera attach="shadow-camera" args={[-20, 20, 20, -20]} />
      </directionalLight>
      <Environment preset="city" />

      <group>
        {bricks.map((brick) => (
          <PlacedBrick 
            key={brick.id} 
            data={brick} 
            onClick={(e) => {
              if (e.delta > 10) return;
              e.stopPropagation();
              if (tool === 'delete') onRemoveBrick(brick.id);
              if (tool === 'paint') onPaintBrick(brick.id);
              // If place, we let the click pass through? No, click on brick adds on top
              if (tool === 'place') handleClick(e); 
            }}
            onHover={handlePointerMove}
          />
        ))}
        
        <BasePlate onMove={handlePointerMove} onClick={handleClick} />
        
        <PreviewGhost 
          pos={ghostPos} 
          type={currentType} 
          rotation={rotation} 
          color={currentColor} 
          visible={isGhostVisible && tool === 'place'} 
        />
        
        <Grid 
          position={[0, 0.01, 0]} 
          args={[100, 100]} 
          cellSize={UNIT_SIZE} 
          sectionSize={UNIT_SIZE * 5} 
          fadeDistance={30} 
          cellColor="#555" 
          sectionColor="#888" 
        />
      </group>
      
      <OrbitControls 
        makeDefault 
        mouseButtons={{
          LEFT: null as any, // We handle clicks manually for placement
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.ROTATE
        }}
      />
    </>
  );
};

export const Scene: React.FC<SceneProps> = (props) => {
  return (
    <Canvas shadows camera={{ position: [10, 10, 10], fov: 45 }}>
      <color attach="background" args={['#1a1a1a']} />
      <SoftShadows size={10} focus={0} samples={10} />
      <SceneContent {...props} />
    </Canvas>
  );
};