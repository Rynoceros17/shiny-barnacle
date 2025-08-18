"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MousePointer, Pencil, Eraser, Circle, RectangleHorizontal,
  Minus, SprayCan, Brush, Pen, Palette, Orbit
} from 'lucide-react';

type Tool = 
  | 'pan' | 'pencil' | 'marker' | 'airbrush' | 'calligraphy'
  | 'line' | 'rectangle' | 'ellipse' | 'eraser';

type ShapeFill = 'stroke' | 'fill';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  id: number;
  points: Point[];
  tool: Tool;
  color: string;
  size: number;
  shapeFill?: ShapeFill;
}

const TOOL_CURSORS: Record<Tool, string> = {
  pan: 'grab',
  pencil: 'crosshair',
  marker: 'crosshair',
  airbrush: 'crosshair',
  calligraphy: 'crosshair',
  line: 'crosshair',
  rectangle: 'crosshair',
  ellipse: 'crosshair',
  eraser: 'crosshair', // We can use a custom cursor for the eraser later
};

export default function InfiniteCanvasPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  // State for drawing
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const nextStrokeId = useRef(0);

  // State for panning and zooming
  const [viewOffset, setViewOffset] = useState<Point>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<Point>({ x: 0, y: 0 });

  // State for tools
  const [tool, setTool] = useState<Tool>('pencil');
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(5);
  const [shapeFill, setShapeFill] = useState<ShapeFill>('stroke');

  const getCanvasContext = (canvas: HTMLCanvasElement | null) => {
    return canvas?.getContext('2d');
  };
  
  const applyStrokeStyle = (ctx: CanvasRenderingContext2D, stroke: Partial<Stroke>) => {
    const currentTool = stroke.tool || tool;
    const currentSize = stroke.size || size;
    const currentColor = stroke.color || color;
    const currentShapeFill = stroke.shapeFill || shapeFill;

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.strokeStyle = currentColor;
    ctx.fillStyle = currentColor;
    ctx.lineWidth = currentSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (currentTool) {
      case 'pencil':
        break;
      case 'marker':
        ctx.globalAlpha = 0.7;
        ctx.lineCap = 'square';
        ctx.lineJoin = 'miter';
        break;
      case 'calligraphy':
        ctx.lineWidth = currentSize / 4;
        break;
      case 'eraser':
        ctx.globalCompositeOperation = 'destination-out';
        break;
    }
  };
  
  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (!stroke.points || stroke.points.length === 0) return;

    applyStrokeStyle(ctx, stroke);
    ctx.beginPath();
    
    const { tool: strokeTool, points } = stroke;

    if (strokeTool === 'airbrush') {
      points.forEach(p => {
        for (let i = 0; i < 20; i++) {
          const angle = Math.random() * 2 * Math.PI;
          const radius = Math.random() * stroke.size;
          ctx.globalAlpha = Math.random() * 0.1;
          ctx.fillRect(p.x + Math.cos(angle) * radius, p.y + Math.sin(angle) * radius, 1, 1);
        }
      });
    } else if (strokeTool === 'line') {
      ctx.moveTo(points[0].x, points[0].y);
      ctx.lineTo(points[1].x, points[1].y);
      ctx.stroke();
    } else if (strokeTool === 'rectangle' || strokeTool === 'ellipse') {
      const start = points[0];
      const end = points[1];
      const width = end.x - start.x;
      const height = end.y - start.y;
      
      if (strokeTool === 'rectangle') {
        if (stroke.shapeFill === 'fill') ctx.fillRect(start.x, start.y, width, height);
        else ctx.strokeRect(start.x, start.y, width, height);
      } else { // Ellipse
        ctx.ellipse(start.x + width / 2, start.y + height / 2, Math.abs(width / 2), Math.abs(height / 2), 0, 0, 2 * Math.PI);
        if (stroke.shapeFill === 'fill') ctx.fill();
        else ctx.stroke();
      }
    } else if (strokeTool === 'calligraphy') {
      // A bit more complex for variable width
      for (let i = 1; i < points.length; i++) {
        const p1 = points[i-1];
        const p2 = points[i];
        const distance = Math.sqrt((p2.x - p1.x)**2 + (p2.y - p1.y)**2);
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

        for (let j = 0; j < distance; j += 1) {
            const x = p1.x + Math.cos(angle) * j;
            const y = p1.y + Math.sin(angle) * j;
            const dynamicWidth = (Math.sin(angle * 2 + Math.PI/2) * 0.5 + 0.5) * stroke.size + stroke.size / 4;
            ctx.beginPath();
            ctx.arc(x, y, dynamicWidth/2, 0, 2 * Math.PI);
            ctx.fill();
        }
      }
    }
    else { // Default path drawing for pencil, marker, eraser
      ctx.moveTo(points[0].x, points[0].y);
      points.forEach(point => ctx.lineTo(point.x, point.y));
      ctx.stroke();
    }
  };
  
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext(canvas);
    if (!ctx || !canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const canvasWidth = rect.width;
    const canvasHeight = rect.height;

    if (canvas.width !== Math.floor(canvasWidth * dpr) || canvas.height !== Math.floor(canvasHeight * dpr)) {
      canvas.width = Math.floor(canvasWidth * dpr);
      canvas.height = Math.floor(canvasHeight * dpr);
      ctx.scale(dpr, dpr);
    }
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    
    ctx.save();
    ctx.translate(viewOffset.x, viewOffset.y);
    
    strokes.forEach(stroke => drawStroke(ctx, stroke));
    
    ctx.restore();
  }, [strokes, viewOffset]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const clearPreviewCanvas = () => {
    const previewCanvas = previewCanvasRef.current;
    const previewCtx = getCanvasContext(previewCanvas);
    if (previewCtx && previewCanvas) {
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    }
  };

  const drawPreview = () => {
    const previewCanvas = previewCanvasRef.current;
    const previewCtx = getCanvasContext(previewCanvas);
    if (!previewCtx || !previewCanvas || currentPoints.length < 2) return;
    
    clearPreviewCanvas();

    const currentStroke: Stroke = {
      id: -1,
      points: currentPoints,
      tool, color, size, shapeFill
    };

    previewCtx.save();
    previewCtx.translate(viewOffset.x, viewOffset.y);
    drawStroke(previewCtx, currentStroke);
    previewCtx.restore();
  };

  useEffect(() => {
    const handleResize = () => {
      const previewCanvas = previewCanvasRef.current;
      if (previewCanvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = previewCanvas.getBoundingClientRect();
        previewCanvas.width = Math.floor(rect.width * dpr);
        previewCanvas.height = Math.floor(rect.height * dpr);
        const ctx = getCanvasContext(previewCanvas);
        ctx?.scale(dpr, dpr);
      }
      redrawCanvas();
    }
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial size setup
    return () => window.removeEventListener('resize', handleResize);
  }, [redrawCanvas]);

  const getCanvasPoint = (clientX: number, clientY: number): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    // No DPR scaling here, as we draw in world coordinates
    return {
      x: clientX - rect.left - viewOffset.x,
      y: clientY - rect.top - viewOffset.y,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'pan') {
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - viewOffset.x, y: e.clientY - viewOffset.y };
      return;
    }

    setIsDrawing(true);
    const point = getCanvasPoint(e.clientX, e.clientY);
    setCurrentPoints([point]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isPanning) {
      const newX = e.clientX - panStartRef.current.x;
      const newY = e.clientY - panStartRef.current.y;
      setViewOffset({ x: newX, y: newY });
      return;
    }
    
    if (!isDrawing) return;

    const point = getCanvasPoint(e.clientX, e.clientY);

    if (['line', 'rectangle', 'ellipse'].includes(tool)) {
      setCurrentPoints(prev => [prev[0], point]);
      drawPreview();
    } else {
      setCurrentPoints(prev => [...prev, point]);
      const currentStroke = { id: -1, points: [...currentPoints, point], tool, color, size };
      const mainCtx = getCanvasContext(canvasRef.current);
      if(mainCtx) {
        mainCtx.save();
        mainCtx.translate(viewOffset.x, viewOffset.y);
        drawStroke(mainCtx, currentStroke);
        mainCtx.restore();
      }
    }
  };

  const handlePointerUp = () => {
    setIsPanning(false);
    if (!isDrawing || currentPoints.length === 0) return;
    
    clearPreviewCanvas();

    // For shape tools, we need at least two points.
    if (['line', 'rectangle', 'ellipse'].includes(tool) && currentPoints.length < 2) {
      setIsDrawing(false);
      setCurrentPoints([]);
      return;
    }
    
    const newStroke: Stroke = {
      id: nextStrokeId.current++,
      points: currentPoints,
      tool,
      color,
      size,
      shapeFill,
    };

    setStrokes(prevStrokes => [...prevStrokes, newStroke]);
    
    setIsDrawing(false);
    setCurrentPoints([]);

    // For non-shape tools, we drew directly on the canvas, so we need to redraw everything
    // to flatten the temporary drawing into the main canvas image.
    if (!['line', 'rectangle', 'ellipse'].includes(tool)) {
      redrawCanvas();
    }
  };

  return (
    <>
      <div className="toolbar">
        <div className="tool-group">
          <button title="Pan (P)" className={`tool-btn ${tool === 'pan' ? 'active' : ''}`} onClick={() => setTool('pan')}><MousePointer size={20} /></button>
        </div>
        <div className="tool-group">
          <button title="Pencil (P)" className={`tool-btn ${tool === 'pencil' ? 'active' : ''}`} onClick={() => setTool('pencil')}><Pencil size={20} /></button>
          <button title="Marker (M)" className={`tool-btn ${tool === 'marker' ? 'active' : ''}`} onClick={() => setTool('marker')}><Pen size={20} /></button>
          <button title="Brush (B)" className={`tool-btn ${tool === 'calligraphy' ? 'active' : ''}`} onClick={() => setTool('calligraphy')}><Brush size={20}/></button>
          <button title="Airbrush (A)" className={`tool-btn ${tool === 'airbrush' ? 'active' : ''}`} onClick={() => setTool('airbrush')}><SprayCan size={20}/></button>
        </div>
        <div className="tool-group">
          <button title="Line (L)" className={`tool-btn ${tool === 'line' ? 'active' : ''}`} onClick={() => setTool('line')}><Minus size={20} /></button>
          <button title="Rectangle (R)" className={`tool-btn ${tool === 'rectangle' ? 'active' : ''}`} onClick={() => setTool('rectangle')}><RectangleHorizontal size={20} /></button>
          <button title="Ellipse (O)" className={`tool-btn ${tool === 'ellipse' ? 'active' : ''}`} onClick={() => setTool('ellipse')}><Circle size={20} /></button>
        </div>
        <div className="tool-group">
          <button title="Eraser (E)" className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`} onClick={() => setTool('eraser')}><Eraser size={20} /></button>
        </div>
      </div>
      
      <div className="tool-options">
         <div className="controls">
          <label htmlFor="color">Color</label>
          <input id="color" type="color" value={color} onChange={e => setColor(e.target.value)} />
        </div>
        <div className="controls">
          <label htmlFor="size">Size ({size}px)</label>
          <input id="size" type="range" min="1" max="100" value={size} onChange={e => setSize(Number(e.target.value))} />
        </div>
        {(tool === 'rectangle' || tool === 'ellipse') && (
            <div className="controls">
                <label>Fill</label>
                <div className="toggle-group">
                    <button className={`tool-btn ${shapeFill === 'stroke' ? 'active' : ''}`} onClick={() => setShapeFill('stroke')}>Stroke</button>
                    <button className={`tool-btn ${shapeFill === 'fill' ? 'active' : ''}`} onClick={() => setShapeFill('fill')}>Fill</button>
                </div>
            </div>
        )}
         <button 
          className="btn"
          onClick={() => setStrokes([])}
        >
          Clear All
        </button>
      </div>

      <div 
        className="canvas-container" 
        style={{ cursor: isPanning ? 'grabbing' : TOOL_CURSORS[tool] }}
      >
        <canvas
          ref={canvasRef}
          style={{ display: 'block', width: '100%', height: '100%', position: 'absolute', zIndex: 0 }}
        />
        <canvas
          ref={previewCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ display: 'block', width: '100%', height: '100%', position: 'absolute', zIndex: 1, touchAction: 'none' }}
        />
      </div>
    </>
  );
}
