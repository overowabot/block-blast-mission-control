"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GRID_SIZE, createEmptyGrid, generateRandomPieces, canPlacePiece, placePiece, clearLines, isGameOver, Piece, Grid } from '@/lib/engine';

const CELL_SIZE = 45;

export default function BlockBlastGame() {
  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [availablePieces, setAvailablePieces] = useState<Piece[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [draggedPiece, setDraggedPiece] = useState<{ piece: Piece, index: number } | null>(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [logs, setLogs] = useState<string[]>(["SYSTEM ONLINE...", "SENSORS CALIBRATED..."]);
  const [shake, setShake] = useState(false);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 10));
  };

  const initGame = useCallback(() => {
    setGrid(createEmptyGrid());
    setAvailablePieces(generateRandomPieces());
    setScore(0);
    setGameOver(false);
    setLogs(["COMMAND CENTER INITIALIZED", "AWAITING SECTOR INPUT"]);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const handlePlacePiece = (pieceIndex: number, row: number, col: number) => {
    const piece = availablePieces[pieceIndex];
    if (canPlacePiece(grid, piece, row, col)) {
      const newGrid = placePiece(grid, piece, row, col);
      const { grid: clearedGrid, clearedRows, clearedCols } = clearLines(newGrid);
      
      const linesCleared = clearedRows.length + clearedCols.length;
      if (linesCleared > 0) {
        setScore(s => s + (linesCleared * 100));
        addLog(`SECTOR STABILIZED: ${linesCleared} LINES WIPED`);
        if (linesCleared >= 3) {
          setShake(true);
          setTimeout(() => setShake(false), 500);
        }
      } else {
        setScore(s => s + 10);
      }

      const newPieces = [...availablePieces];
      newPieces[pieceIndex] = null; // Mark as used

      // Refill pieces if all are used
      if (newPieces.every(p => p === null)) {
        setAvailablePieces(generateRandomPieces());
        addLog("NEW DATA PACKETS RECEIVED");
      } else {
        setAvailablePieces(newPieces as Piece[]);
      }

      setGrid(clearedGrid);
      
      if (isGameOver(clearedGrid, newPieces.filter(p => p !== null) as Piece[])) {
        setGameOver(true);
        addLog("CRITICAL FAILURE: GRID SATURATED");
      }
    }
  };

  return (
    <div className={`flex flex-col lg:flex-row gap-8 p-8 min-h-screen items-center justify-center text-cyan-400 font-mono ${shake ? 'animate-bounce' : ''}`}>
      <div className="crt-scanline" />
      
      {/* LEFT MONITOR: Stats & Logs */}
      <div className="flex flex-col gap-6 w-full max-w-xs">
        <div className="mission-control-border p-4 bg-slate-900/50 backdrop-blur-sm">
          <h2 className="text-xs opacity-50 mb-2 uppercase tracking-widest">System Status</h2>
          <div className="text-2xl font-bold glitch-text">SCORE: {score}</div>
          <div className="text-xs mt-2 opacity-70">STABILITY: {(100 - (grid.flat().filter(c => c === 1).length / (GRID_SIZE * GRID_SIZE) * 100)).toFixed(1)}%</div>
        </div>

        <div className="mission-control-border p-4 bg-slate-900/50 backdrop-blur-sm h-64 flex flex-col">
          <h2 className="text-xs opacity-50 mb-2 uppercase tracking-widest">System Log</h2>
          <div className="flex-1 overflow-y-auto text-[10px] space-y-1 opacity-80">
            {logs.map((log, i) => (
              <div key={i} className="border-l-2 border-cyan-500 pl-2 py-1 animate-in slide-in-from-left duration-300">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CENTER MONITOR: Game Board */}
      <div className="relative p-4 bg-slate-900/80 mission-control-border">
        <div className="grid grid-cols-8 gap-1 bg-cyan-900/20 p-1">
          {grid.map((row, rIdx) => 
            row.map((cell, cIdx) => (
              <motion.div 
                key={`${rIdx}-${cIdx}`}
                animate={{ 
                  backgroundColor: cell === 1 ? 'var(--holographic-cyan)' : 'rgba(0, 243, 255, 0.05)',
                  boxShadow: cell === 1 ? '0 0 10px var(--holographic-cyan)' : 'none'
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-sm border border-cyan-900/30"
              />
            ))
          )}
        </div>

        {gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-obsidian/80 backdrop-blur-sm z-20 p-8 text-center">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }}
              className="mission-control-border p-8 bg-slate-900 border-amber-500 text-amber-500"
            >
              <h2 className="text-3xl font-bold mb-4 glitch-text">SENSORY OVERLOAD</h2>
              <p className="text-sm mb-6 opacity-80">All sectors saturated. Mission failed.</p>
              <button 
                onClick={initGame}
                className="px-6 py-2 border border-amber-500 hover:bg-amber-500 hover:text-black transition-colors font-bold uppercase text-xs"
              >
                Reboot System
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* RIGHT MONITOR: Incoming Buffer */}
      <div className="flex flex-col gap-6 w-full max-w-xs">
        <div className="mission-control-border p-4 bg-slate-900/50 backdrop-blur-sm">
          <h2 className="text-xs opacity-50 mb-2 uppercase tracking-widest">Incoming Buffer</h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <AnimatePresence>
              {availablePieces.map((piece, idx) => (
                piece && (
                  <motion.div 
                    key={idx}
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => {
                      // For simplicity in a subagent demo, we'll use click-to-select
                      // Real drag-and-drop requires complex coordinate math
                      setDraggedPiece({ piece, index: idx });
                    }}
                    className="cursor-pointer p-2 bg-cyan-900/30 border border-cyan-500/50 hover:border-cyan-400"
                  >
                    <div className="grid grid-cols-5 gap-1">
                      {piece.map((row, rIdx) => (
                        <React.Fragment key={rIdx}>
                          {Array.from({ length: 5 }).map((_, cIdx) => (
                            <div 
                              key={cIdx} 
                              className={`w-4 h-4 rounded-sm ${
                                (row[cIdx] === 1 || (cIdx < row.length && row[cIdx] === 1)) 
                                ? 'bg-cyan-400 shadow-[0_0_5px_rgba(0,243,255,0.8)]' 
                                : 'bg-transparent'
                              }`}
                            />
                          ))}
                        </React.Fragment>
                      ))}
                    </div>
                  </motion.div>
                )
              ))}
            </AnimatePresence>
          </div>
        </div>
        
        {draggedPiece && (
          <div className="mission-control-border p-4 bg-slate-900/50 backdrop-blur-sm text-center">
          <div className="text-xs uppercase opacity-50 mb-2">Active Packet</div>
          <div className="text-xs text-amber-400 animate-pulse">
            SELECT TARGET SECTOR (GRID)
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
