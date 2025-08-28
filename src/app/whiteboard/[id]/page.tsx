
"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MousePointer, Pencil, Eraser, Circle, RectangleHorizontal,
  Minus
} from 'lucide-react';

type Tool = 
  | 'pan' | 'marker' 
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
  marker: 'crosshair',
  line: 'crosshair',
  rectangle: 'crosshair',
  ellipse: 'crosshair',
  eraser: 'crosshair',
};

const PRESET_COLORS = ['#EF4444', '#EAB308', '#22C55E', '#3B82F6', '#6366F1', '#EC4899', '#F97316', '#FFFFFF', '#94A3B8', '#000000'];
const PRESET_SIZES = [
    { label: 'S', value: 4 },
    { label: 'M', value: 12 },
    { label: 'L', value: 24 },
    { label: 'XL', value: 48 },
];


export default function WhiteboardPage({ params }: { params: { id: string } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const canvasId = params.id;

  // State for drawing
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const lastSentStrokeId = useRef(-1);

  // State for panning and zooming
  const [viewOffset, setViewOffset] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<Point>({ x: 0, y: 0 });

  // State for tools
  const [tool, setTool] = useState<Tool>('marker');
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(12);
  const [shapeFill, setShapeFill] = useState<ShapeFill>('stroke');
  
  const getCanvasContext = (canvas: HTMLCanvasElement | null) => {
    return canvas?.getContext('2d');
  };
  
  const applyStrokeStyle = (ctx: CanvasRenderingContext2D, stroke: Partial<Stroke>) => {
    const currentTool = stroke.tool || tool;
    const currentSize = stroke.size || size;
    const currentColor = stroke.color || color;

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.strokeStyle = currentColor;
    ctx.fillStyle = currentColor;
    ctx.lineWidth = currentSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = "rgba(0,0,0,1)"; 
      ctx.lineWidth = currentSize;
       ctx.lineCap = 'round';
    }
  };
  
  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (!stroke.points || stroke.points.length === 0) return;

    applyStrokeStyle(ctx, stroke);
    ctx.beginPath();
    
    const { tool: strokeTool, points } = stroke;

    if (strokeTool === 'line') {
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
        ctx.beginPath();
        ctx.ellipse(start.x + width / 2, start.y + height / 2, Math.abs(width / 2), Math.abs(height / 2), 0, 0, 2 * Math.PI);
        if (stroke.shapeFill === 'fill') ctx.fill();
        else ctx.stroke();
      }
    } else { // Default path drawing for marker, eraser
       if (stroke.tool === 'eraser') {
          const path = new Path2D();
          path.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length; i++) {
            path.lineTo(points[i].x, points[i].y);
          }
          ctx.stroke(path);
      } else {
        // For marker/pencil, just stroke the path
        ctx.moveTo(points[0].x, points[0].y);
        points.forEach(point => ctx.lineTo(point.x, point.y));
        ctx.stroke();
      }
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
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.save();
    ctx.translate(viewOffset.x, viewOffset.y);
    ctx.scale(zoom, zoom);
    
    strokes.forEach(stroke => drawStroke(ctx, stroke));
    
    ctx.restore();
  }, [strokes, viewOffset, zoom]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);

  const drawPreview = () => {
    const previewCanvas = previewCanvasRef.current;
    const previewCtx = getCanvasContext(previewCanvas);
    if (!previewCtx || !previewCanvas || currentPoints.length === 0) return;
    
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

    const currentStroke: Stroke = {
      id: -1,
      points: currentPoints,
      tool, color, size, shapeFill
    };

    previewCtx.save();
    previewCtx.translate(viewOffset.x, viewOffset.y);
    previewCtx.scale(zoom, zoom);
    drawStroke(previewCtx, currentStroke);
    previewCtx.restore();
  };

  useEffect(() => {
    const handleResize = () => {
      const mainCanvas = canvasRef.current;
      const previewCanvas = previewCanvasRef.current;
      if (previewCanvas && mainCanvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = mainCanvas.getBoundingClientRect();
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
    return {
      x: (clientX - rect.left - viewOffset.x) / zoom,
      y: (clientY - rect.top - viewOffset.y) / zoom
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
    e.preventDefault();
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
    } else {
      setCurrentPoints(prev => [...prev, point]);
    }
  };
  
  useEffect(() => {
    if (isDrawing) {
        drawPreview();
    }
  }, [currentPoints, isDrawing, viewOffset, zoom]); // Re-draw preview on viewOffset/zoom change

  const handlePointerUp = async () => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (!isDrawing || currentPoints.length === 0) return;
    
    const previewCtx = previewCanvasRef.current?.getContext('2d');
    previewCtx?.clearRect(0,0, previewCtx.canvas.width, previewCtx.canvas.height);

    if (['line', 'rectangle', 'ellipse'].includes(tool) && currentPoints.length < 2) {
      setIsDrawing(false);
      setCurrentPoints([]);
      return;
    }
    
    const newStroke: Stroke = {
      id: Date.now() + Math.random(), // More robust temporary ID
      points: currentPoints,
      tool,
      color,
      size,
      shapeFill,
    };
    
    setIsDrawing(false);
    setCurrentPoints([]);
    
    setStrokes(prevStrokes => [...prevStrokes, newStroke]);
    
    try {
      await fetch(`/api/strokes?id=${canvasId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStroke),
      });
      lastSentStrokeId.current = newStroke.id;
    } catch (error) {
      console.error('Failed to save stroke:', error);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const { clientX, clientY, deltaY } = e;
  
    const zoomFactor = 0.05;
    const newZoom = Math.max(0.1, Math.min(5, zoom - deltaY * zoomFactor * 0.1));
  
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    const mouseX = clientX - rect.left;
    const mouseY = clientY - rect.top;
  
    const mouseBeforeZoom = {
      x: (mouseX - viewOffset.x) / zoom,
      y: (mouseY - viewOffset.y) / zoom,
    };
  
    const newViewOffsetX = mouseX - mouseBeforeZoom.x * newZoom;
    const newViewOffsetY = mouseY - mouseBeforeZoom.y * newZoom;
  
    setZoom(newZoom);
    setViewOffset({ x: newViewOffsetX, y: newViewOffsetY });
  };


  const centerOnDrawing = useCallback((strokesToCenter: Stroke[]) => {
    if (strokesToCenter.length === 0 || !canvasRef.current) return;
  
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  
    strokesToCenter.forEach(stroke => {
      stroke.points.forEach(point => {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
      });
    });

    if (minX === Infinity) return; // No points found
  
    const drawingWidth = maxX - minX;
    const drawingHeight = maxY - minY;
    const drawingCenterX = minX + drawingWidth / 2;
    const drawingCenterY = minY + drawingHeight / 2;
    
    const { width: canvasWidth, height: canvasHeight } = canvasRef.current.getBoundingClientRect();

    // Add some padding
    const padding = 50; 
    const newZoom = Math.min(
      (canvasWidth - padding * 2) / drawingWidth,
      (canvasHeight - padding * 2) / drawingHeight,
      1 // Don't zoom in more than 100% on initial load
    );
    setZoom(newZoom);
  
    setViewOffset({
      x: (canvasWidth / 2) - (drawingCenterX * newZoom),
      y: (canvasHeight / 2) - (drawingCenterY * newZoom),
    });
  }, []);

  // Fetch strokes from the server
  useEffect(() => {
    let isFirstLoad = true;
    const fetchStrokes = async () => {
      try {
        const response = await fetch(`/api/strokes?id=${canvasId}`);
        if (response.ok) {
          const serverStrokes: Stroke[] = await response.json();
          
          setStrokes(currentStrokes => {
            const serverStrokeIds = new Set(serverStrokes.map(s => s.id));
            const localOnlyStrokes = currentStrokes.filter(s => !serverStrokeIds.has(s.id));
            return [...serverStrokes, ...localOnlyStrokes];
          });

          if (isFirstLoad && serverStrokes.length > 0) {
            centerOnDrawing(serverStrokes);
            isFirstLoad = false;
          }
        }
      } catch (error) {
        console.error('Failed to fetch strokes:', error);
      }
    };
    
    fetchStrokes();

    // Set up polling
    const interval = setInterval(fetchStrokes, 1000); // Poll every second
    return () => clearInterval(interval);
  }, [canvasId, centerOnDrawing]);

  return (
    <>
      <div className="toolbar">
        <div className="tool-group">
          <button title="Pan (P)" className={`tool-btn ${tool === 'pan' ? 'active' : ''}`} onClick={() => setTool('pan')}><MousePointer size={20} /></button>
        </div>
        <div className="tool-group">
          <button title="Marker (M)" className={`tool-btn ${tool === 'marker' ? 'active' : ''}`} onClick={() => setTool('marker')}><Pencil size={20} /></button>
          <button title="Eraser (E)" className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`} onClick={() => setTool('eraser')}><Eraser size={20} /></button>
        </div>
        <div className="tool-group">
          <button title="Line (L)" className={`tool-btn ${tool === 'line' ? 'active' : ''}`} onClick={() => setTool('line')}><Minus size={20} /></button>
          <button title="Rectangle (R)" className={`tool-btn ${tool === 'rectangle' ? 'active' : ''}`} onClick={() => setTool('rectangle')}><RectangleHorizontal size={20} /></button>
          <button title="Ellipse (O)" className={`tool-btn ${tool === 'ellipse' ? 'active' : ''}`} onClick={() => setTool('ellipse')}><Circle size={20} /></button>
        </div>
      </div>
      
      <div className="tool-options">
         <div className="controls">
          <label>Color</label>
          <div className="preset-group">
            {PRESET_COLORS.map(c => (
              <button 
                key={c}
                className={`color-btn ${color === c ? 'active' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
                title={c}
              />
            ))}
          </div>
        </div>
        <div className="controls">
          <label>Size</label>
          <div className="preset-group">
            {PRESET_SIZES.map(s => (
                <button 
                  key={s.label}
                  className={`size-btn ${size === s.value ? 'active' : ''}`}
                  onClick={() => setSize(s.value)}
                >
                  {s.label}
                </button>
            ))}
          </div>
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
      </div>

      <div 
        className="canvas-container" 
        style={{ cursor: isPanning ? 'grabbing' : TOOL_CURSORS[tool] }}
        onWheel={handleWheel}
      >
        <canvas
          ref={canvasRef}
          style={{ display: 'block', width: '100%', height: '100%', position: 'absolute', zIndex: 0, backgroundColor: 'white' }}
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
