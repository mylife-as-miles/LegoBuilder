import React from 'react';
import { BrickType, BRICK_TYPES, COLORS } from '../types';
import { MousePointer2, Trash2, PaintBucket, RotateCw, Undo, Redo, Save, Download } from 'lucide-react';

interface ToolbarProps {
  currentTool: 'place' | 'delete' | 'paint';
  setTool: (t: 'place' | 'delete' | 'paint') => void;
  currentType: BrickType;
  setType: (t: BrickType) => void;
  currentColor: string;
  setColor: (c: string) => void;
  rotation: number;
  rotate: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSave: () => void;
  brickCount: number;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  currentTool,
  setTool,
  currentType,
  setType,
  currentColor,
  setColor,
  rotation,
  rotate,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onSave,
  brickCount
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4">
      {/* Top Bar */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/60 backdrop-blur-md p-2 rounded-xl flex gap-2 border border-white/10 text-white shadow-lg">
          <button 
            onClick={onUndo} 
            disabled={!canUndo}
            className={`p-2 rounded-lg hover:bg-white/20 transition ${!canUndo ? 'opacity-30' : ''}`}
            title="Undo (Ctrl+Z)"
          >
            <Undo size={20} />
          </button>
          <button 
            onClick={onRedo} 
            disabled={!canRedo}
            className={`p-2 rounded-lg hover:bg-white/20 transition ${!canRedo ? 'opacity-30' : ''}`}
            title="Redo (Ctrl+Y)"
          >
            <Redo size={20} />
          </button>
          <div className="w-px bg-white/20 mx-1"></div>
          <button 
            onClick={onSave} 
            className="p-2 rounded-lg hover:bg-white/20 transition"
            title="Save JSON"
          >
            <Save size={20} />
          </button>
          <div className="flex items-center px-2 text-xs font-mono text-gray-400">
            {brickCount} BRICKS
          </div>
        </div>

        <div className="bg-black/60 backdrop-blur-md p-2 rounded-xl flex gap-2 border border-white/10 text-white shadow-lg">
           <div className="text-xs font-bold px-2 flex items-center text-gray-400 uppercase tracking-wider">
             Right Click to Orbit
           </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex gap-4 items-end pointer-events-auto">
        
        {/* Tools */}
        <div className="bg-black/60 backdrop-blur-md p-2 rounded-xl flex flex-col gap-2 border border-white/10 shadow-lg">
          <button 
            onClick={() => setTool('place')}
            className={`p-3 rounded-lg transition ${currentTool === 'place' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-white/10'}`}
            title="Place Tool"
          >
            <MousePointer2 size={24} />
          </button>
          <button 
            onClick={() => setTool('paint')}
            className={`p-3 rounded-lg transition ${currentTool === 'paint' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-white/10'}`}
            title="Paint Tool"
          >
            <PaintBucket size={24} />
          </button>
          <button 
            onClick={() => setTool('delete')}
            className={`p-3 rounded-lg transition ${currentTool === 'delete' ? 'bg-red-600 text-white' : 'text-gray-400 hover:bg-white/10'}`}
            title="Delete Tool"
          >
            <Trash2 size={24} />
          </button>
        </div>

        {/* Brick Selection */}
        <div className="bg-black/60 backdrop-blur-md p-4 rounded-xl flex flex-col gap-4 border border-white/10 shadow-lg min-w-[300px]">
          
          <div className="flex justify-between items-center">
            <span className="text-white text-sm font-bold uppercase tracking-wide">Bricks</span>
             <button 
              onClick={rotate}
              className="flex items-center gap-2 text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-white transition"
              title="Rotate (R)"
            >
              <RotateCw size={14} />
              ROTATE ({rotation === 0 ? '0°' : '90°'})
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {Object.values(BRICK_TYPES).map((b) => (
              <button
                key={b.type}
                onClick={() => setType(b.type)}
                className={`
                  aspect-square rounded-lg border-2 flex items-center justify-center text-xs font-bold transition relative overflow-hidden
                  ${currentType === b.type ? 'border-blue-500 bg-white/10 text-white' : 'border-transparent bg-black/40 text-gray-400 hover:bg-white/5'}
                `}
              >
                {/* Simple visual representation of ratio */}
                <div 
                  className="bg-current opacity-50 rounded-sm"
                  style={{ 
                    width: `${b.width * 8}px`, 
                    height: `${b.depth * 8}px` 
                  }}
                ></div>
                <span className="absolute bottom-1 text-[10px] opacity-70">{b.label}</span>
              </button>
            ))}
          </div>

          <div className="h-px bg-white/10 w-full"></div>

          <div className="flex justify-between items-center">
            <span className="text-white text-sm font-bold uppercase tracking-wide">Colors</span>
            <div className="w-6 h-6 rounded-full border border-white/20" style={{backgroundColor: currentColor}}></div>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {COLORS.map((c) => (
              <button
                key={c.name}
                onClick={() => setColor(c.hex)}
                className={`
                  w-8 h-8 rounded-full border-2 shadow-sm transition hover:scale-110
                  ${currentColor === c.hex ? 'border-white scale-110' : 'border-transparent'}
                `}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
