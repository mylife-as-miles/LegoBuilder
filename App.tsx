import React, { useState, useEffect, useCallback } from 'react';
import { BrickData, BrickType } from './types';
import { Scene } from './components/Scene';
import { Toolbar } from './components/Toolbar';

function App() {
  const [bricks, setBricks] = useState<BrickData[]>([]);
  // History stack for Undo/Redo
  const [history, setHistory] = useState<BrickData[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [tool, setTool] = useState<'place' | 'delete' | 'paint'>('place');
  const [currentType, setCurrentType] = useState<BrickType>('2x4');
  const [currentColor, setCurrentColor] = useState('#ef4444');
  const [rotation, setRotation] = useState(0); // 0 or 1

  // History Helper
  const updateBricksWithHistory = (newBricks: BrickData[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newBricks);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setBricks(newBricks);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setBricks(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setBricks(history[historyIndex + 1]);
    }
  };

  const handleAddBrick = (brick: BrickData) => {
    updateBricksWithHistory([...bricks, brick]);
  };

  const handleRemoveBrick = (id: string) => {
    updateBricksWithHistory(bricks.filter(b => b.id !== id));
  };

  const handlePaintBrick = (id: string) => {
    updateBricksWithHistory(bricks.map(b => b.id === id ? { ...b, color: currentColor } : b));
  };

  const handleRotate = () => {
    setRotation(prev => (prev === 0 ? 1 : 0));
  };

  const handleSave = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(bricks));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "brick-creation.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r') {
        handleRotate();
      }
      if (e.key.toLowerCase() === 'z' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }
      if (e.key.toLowerCase() === 'y' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleRedo();
      }
      if (e.key === '1') setTool('place');
      if (e.key === '2') setTool('paint');
      if (e.key === '3') setTool('delete');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rotation, historyIndex, history, tool]); // Deps for state access if needed, though setters are stable

  return (
    <div className="w-full h-full relative bg-neutral-900 select-none">
      <Scene 
        bricks={bricks}
        currentType={currentType}
        currentColor={currentColor}
        rotation={rotation}
        tool={tool}
        onAddBrick={handleAddBrick}
        onRemoveBrick={handleRemoveBrick}
        onPaintBrick={handlePaintBrick}
      />
      
      <Toolbar 
        currentTool={tool}
        setTool={setTool}
        currentType={currentType}
        setType={setCurrentType}
        currentColor={currentColor}
        setColor={setCurrentColor}
        rotation={rotation}
        rotate={handleRotate}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onSave={handleSave}
        brickCount={bricks.length}
      />
    </div>
  );
}

export default App;
