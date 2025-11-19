export type BrickType = '1x1' | '1x2' | '1x3' | '1x4' | '2x2' | '2x3' | '2x4';

export interface Dimensions {
  width: number; // in grid units (studs)
  depth: number; // in grid units (studs)
}

export interface BrickData {
  id: string;
  type: BrickType;
  color: string;
  position: [number, number, number]; // x, y, z in grid units
  rotation: number; // 0 or 1 (0deg or 90deg)
}

export interface BrickConfig {
  type: BrickType;
  label: string;
  width: number;
  depth: number;
}

export const BRICK_TYPES: Record<BrickType, BrickConfig> = {
  '1x1': { type: '1x1', label: '1x1', width: 1, depth: 1 },
  '1x2': { type: '1x2', label: '1x2', width: 1, depth: 2 },
  '1x3': { type: '1x3', label: '1x3', width: 1, depth: 3 },
  '1x4': { type: '1x4', label: '1x4', width: 1, depth: 4 },
  '2x2': { type: '2x2', label: '2x2', width: 2, depth: 2 },
  '2x3': { type: '2x3', label: '2x3', width: 2, depth: 3 },
  '2x4': { type: '2x4', label: '2x4', width: 2, depth: 4 },
};

export const COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'White', hex: '#f8fafc' },
  { name: 'Black', hex: '#1e293b' },
  { name: 'Gray', hex: '#94a3b8' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Purple', hex: '#a855f7' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Brown', hex: '#78350f' },
  { name: 'Teal', hex: '#14b8a6' },
];

// Dimensions in ThreeJS World Units
export const UNIT_SIZE = 1; // 1 stud width/depth
export const BRICK_HEIGHT = 1.2; // Height of a brick relative to width
export const PLATE_HEIGHT = 0.4; // (Not used yet, but good for future)
