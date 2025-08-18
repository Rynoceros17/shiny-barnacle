"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';

// Define the structure for a single stroke
interface Stroke {
  points: { x: number; y: number }[];
  color: string;
  size: number;
}

// Define the structure for the view offset (for panning)
interface Point {
  x: number;
  y: number;
}

export default function InfiniteCanvasPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  
  const [viewOffset, setViewOffset] = useState<Point>({ x: 0, y: 0 });
  const panStartRef = useRef<Point>({ x: 0, y: 0 });

  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(5);
  const [tool, setTool] = useState<'draw' | 'pan'>('draw');

  // Redraw the canvas whenever strokes or viewOffset changes
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const canvasWidth = rect.width;
    const canvasHeight = rect.height;

    // Set canvas dimensions considering device pixel ratio
    if (canvas.width !== Math.floor(canvasWidth * dpr) || canvas.height !== Math.floor(canvasHeight * dpr)) {
      canvas.width = Math.floor(canvasWidth * dpr);
      canvas.height = Math.floor(canvasHeight * dpr);
      ctx.scale(dpr, dpr);
    }
    
    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    
    // Apply pan offset
    ctx.save();
    ctx.translate(viewOffset.x, viewOffset.y);
    
    // Draw all completed strokes
    strokes.forEach(stroke => {
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (stroke.points.length > 0) {
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        stroke.points.forEach(point => {
          ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      }
    });

    // Draw the current stroke in progress
    if (currentPoints.length > 0) {
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      currentPoints.forEach(point => {
        ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    }
    
    ctx.restore();
  }, [strokes, currentPoints, viewOffset, color, size]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  useEffect(() => {
    const handleResize = () => redrawCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [redrawCanvas]);

  const getCanvasPoint = (clientX: number, clientY: number): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left - viewOffset.x,
      y: clientY - rect.top - viewOffset.y,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'draw') {
      setIsDrawing(true);
      const point = getCanvasPoint(e.clientX, e.clientY);
      setCurrentPoints([point]);
    } else if (tool === 'pan') {
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - viewOffset.x, y: e.clientY - viewOffset.y };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDrawing) {
      const point = getCanvasPoint(e.clientX, e.clientY);
      setCurrentPoints(prev => [...prev, point]);
    } else if (isPanning) {
      const newX = e.clientX - panStartRef.current.x;
      const newY = e.clientY - panStartRef.current.y;
      setViewOffset({ x: newX, y: newY });
    }
  };

  const handlePointerUp = () => {
    if (isDrawing) {
      if (currentPoints.length > 1) {
        setStrokes(prevStrokes => [
          ...prevStrokes,
          { points: currentPoints, color, size },
        ]);
      }
      setCurrentPoints([]);
    }
    setIsDrawing(false);
    setIsPanning(false);
  };

  // Keyboard shortcut for panning (Spacebar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' && tool !== 'pan') {
        e.preventDefault();
        setTool('pan');
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        setTool('draw');
        setIsPanning(false); // Ensure panning stops when space is released
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [tool]);


  return (
    <>
      <div className="toolbar">
        <div className="controls">
          <label htmlFor="color">Color</label>
          <input id="color" type="color" value={color} onChange={e => setColor(e.target.value)} />
        </div>
        <div className="controls">
          <label htmlFor="size">Size</label>
          <input id="size" type="range" min="1" max="50" value={size} onChange={e => setSize(Number(e.target.value))} />
        </div>
        <button 
          className={`btn ${tool === 'draw' ? 'active' : ''}`}
          onClick={() => setTool('draw')}
        >
          Draw
        </button>
        <button 
          className={`btn ${tool === 'pan' ? 'active' : ''}`}
          onClick={() => setTool('pan')}
        >
          Pan (Spacebar)
        </button>
         <button 
          className="btn"
          onClick={() => setStrokes([])}
        >
          Clear All
        </button>
      </div>

      <div 
        className="canvas-container" 
        style={{ cursor: tool === 'pan' ? 'grab' : 'crosshair' }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>
    </>
  );
}
