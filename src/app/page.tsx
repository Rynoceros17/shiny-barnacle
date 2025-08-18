"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

const ROUNDS = [
  { label: "10 seconds", seconds: 10 },
  { label: "1 minute", seconds: 60 },
  { label: "5 minutes", seconds: 300 },
];

const TOPICS = [
  "A cat astronaut", "A haunted skateboard", "Sydney Harbour in the rain",
  "Dragon made of clouds", "Retro arcade machine", "A shoe that is actually a house",
  "Koala DJ", "Underwater city", "Robot with a plant growing inside",
  "Alien fast-food drive-thru", "Surfing dinosaur", "Giant ramen bowl skyline",
];

interface Snapshot {
  roundIdx: number;
  dataUrl: string;
}

export default function DrawingChallengePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const timerFillRef = useRef<HTMLDivElement>(null);
  
  const [topic, setTopic] = useState("");
  const [currentRound, setCurrentRound] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);
  
  const [tool, setTool] = useState("pen"); // "pen" | "eraser"
  const [color, setColor] = useState("#ffffff");
  const [size, setSize] = useState(6);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [showOverlay, setShowOverlay] = useState(true);
  const [overlayTitle, setOverlayTitle] = useState("Ready?");
  const [overlayDesc, setOverlayDesc] = useState("");

  const roundStartTimeRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  const applyStrokeStyle = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = color;
    }
    ctx.lineWidth = size;
  }, [tool, color, size]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#101224";
    ctx.fillRect(0, 0, rect.width, rect.height);
    if(timerFillRef.current) timerFillRef.current.style.width = "0%";
    applyStrokeStyle();
  }, [applyStrokeStyle]);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctxRef.current = canvas.getContext("2d");
    if(ctxRef.current){
        ctxRef.current.scale(dpr, dpr);
        ctxRef.current.lineCap = "round";
        ctxRef.current.lineJoin = "round";
    }
    clearCanvas();
  }, [clearCanvas]);


  const endRound = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    if (timerFillRef.current) timerFillRef.current.style.width = "100%";

    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL("image/png");
      setSnapshots(prev => [...prev, { roundIdx: currentRound, dataUrl }]);
    }
    
    const nextRound = currentRound + 1;

    if (nextRound < ROUNDS.length) {
      clearCanvas();
      setOverlayTitle("Time's up!");
      setOverlayDesc(`Next: ${ROUNDS[nextRound].label}`);
      setShowOverlay(true);
    } else {
      setOverlayTitle("All rounds complete 🎉");
      setOverlayDesc("Save your images or start a new topic.");
      setShowOverlay(true);
    }
    setCurrentRound(nextRound);
  }, [currentRound, clearCanvas]);

  const updateTimer = useCallback(() => {
    if (!isRunning || isPaused) {
      if(rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      return;
    };

    const round = ROUNDS[currentRound];
    const elapsed = (performance.now() - roundStartTimeRef.current) / 1000;
    const newRemaining = Math.max(0, round.seconds - elapsed);
    setRemainingTime(newRemaining);

    const pct = Math.max(0, Math.min(1, elapsed / round.seconds));
    if (timerFillRef.current) {
        timerFillRef.current.style.width = `${pct * 100}%`;
    }
    
    if (newRemaining <= 0) {
      endRound();
    } else {
      rafIdRef.current = requestAnimationFrame(updateTimer);
    }
  }, [isRunning, isPaused, currentRound, endRound]);


  const startRound = () => {
    setIsRunning(true);
    setIsPaused(false);
    setShowOverlay(false);
    setRemainingTime(ROUNDS[currentRound].seconds);
    roundStartTimeRef.current = performance.now();
    rafIdRef.current = requestAnimationFrame(updateTimer);
  };
  
  const pauseRound = () => {
    setIsRunning(false);
    setIsPaused(true);
    if(rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    setOverlayTitle("Paused");
    setOverlayDesc(`Round ${currentRound + 1} of 3 — ${ROUNDS[currentRound].label}`);
    setShowOverlay(true);
  };
  
  const resumeRound = () => {
    setIsRunning(true);
    setIsPaused(false);
    setShowOverlay(false);
    const elapsedSeconds = ROUNDS[currentRound].seconds - remainingTime;
    roundStartTimeRef.current = performance.now() - elapsedSeconds * 1000;
    rafIdRef.current = requestAnimationFrame(updateTimer);
  };

  const resetRun = useCallback(() => {
    setCurrentRound(0);
    setIsRunning(false);
    setIsPaused(false);
    if(rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    setSnapshots([]);
    clearCanvas();
    setRemainingTime(ROUNDS[0].seconds);
    setOverlayTitle("Ready?");
    setOverlayDesc(`Round 1 of 3 — ${ROUNDS[0].label}`);
    setShowOverlay(true);
  }, [clearCanvas]);
  
  const handleNewTopic = useCallback(() => {
    const newTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    setTopic(newTopic);
    document.title = `${newTopic} • 10s • 1m • 5m`;
    resetRun();
  }, [resetRun]);
  
  useEffect(() => {
    handleNewTopic();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [handleNewTopic, resizeCanvas]);

  useEffect(() => {
    applyStrokeStyle();
  }, [tool, color, size, applyStrokeStyle]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left);
    const y = (e.clientY - rect.top);
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isRunning && currentRound < ROUNDS.length) return;
    setIsDrawing(true);
    const { x, y } = getPos(e);
    ctxRef.current!.beginPath();
    ctxRef.current!.moveTo(x, y);
    applyStrokeStyle();
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const { x, y } = getPos(e);
    ctxRef.current!.lineTo(x, y);
    ctxRef.current!.stroke();
  };
  
  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDrawing(false);
  };
  
  const handleStartPauseResume = () => {
    if (currentRound >= ROUNDS.length) {
      handleNewTopic();
      return;
    }
    if (isRunning) {
      pauseRound();
    } else {
      if(isPaused) {
        resumeRound();
      } else {
        startRound();
      }
    }
  };

  const handleSkipRound = () => {
      if (currentRound >= ROUNDS.length) {
          handleNewTopic();
          return;
      }
      endRound();
  }

  const downloadDataUrl = (dataUrl: string, filename: string) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    a.click();
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s}s`;
  };

  const startButtonText = () => {
    if (currentRound >= ROUNDS.length) return "Restart";
    if (isRunning) return `${formatTime(remainingTime)} • Pause`;
    if (isPaused) return "Resume";
    if (snapshots.length > 0 && currentRound < ROUNDS.length) return "Start Next Round";
    return "Start";
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === " ") { e.preventDefault(); handleStartPauseResume(); }
      if (e.key === "e") { setTool("eraser"); }
      if (e.key === "p") { setTool("pen"); }
      if (e.key === "c") { e.preventDefault(); clearCanvas(); }
      if (e.key === "s") { 
          e.preventDefault();
          const url = canvasRef.current?.toDataURL("image/png");
          if(url) downloadDataUrl(url, "canvas.png");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRunning, isPaused, currentRound, clearCanvas, handleStartPauseResume]);


  return (
    <>
      <header>
        <h1>10s • 1m • 5m Drawing Challenge</h1>
        <span className="badge">MVP • Next.js</span>
      </header>

      <div className="container">
        <div className="toolbar">
          <div className="topic">
            <span>Topic:</span>
            <span id="topicText" className="pill">{topic}</span>
            <button id="newTopicBtn" className="btn" onClick={handleNewTopic}>New topic</button>
          </div>

          <div className="controls">
            <label>Color</label>
            <input id="color" type="color" value={color} onChange={e => setColor(e.target.value)} />
          </div>

          <div className="controls">
            <label>Size</label>
            <input id="size" type="range" min="1" max="40" value={size} onChange={e => setSize(Number(e.target.value))} />
          </div>

          <div className="toggle" role="group" aria-label="Tool">
            <button id="penBtn" className={tool === 'pen' ? 'active' : ''} onClick={() => setTool('pen')}>Pen</button>
            <button id="eraserBtn" className={tool === 'eraser' ? 'active' : ''} onClick={() => setTool('eraser')}>Eraser</button>
          </div>

          <button id="clearBtn" className="btn ghost" onClick={clearCanvas}>Clear</button>
          <button id="saveBtn" className="btn ghost" onClick={() => {
              const url = canvasRef.current?.toDataURL("image/png");
              if (url) downloadDataUrl(url, "canvas.png");
          }}>Save PNG</button>
          <button id="startBtn" className="btn primary" onClick={handleStartPauseResume}>
            {startButtonText()}
          </button>
        </div>

        <div className="stage">
          <div className="timerbar"><div id="timerfill" ref={timerFillRef} className="timerfill"></div></div>
          <div className="canvas-wrap">
            <canvas id="board" ref={canvasRef} 
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
             />
            {showOverlay && (
              <div id="overlay" className="overlay">
                <div className="card">
                  <h2 id="overlayTitle">{overlayTitle}</h2>
                  <p id="overlayDesc" className="muted">{overlayDesc}</p>
                  <div className="row" style={{ justifyContent: 'center' }}>
                    <button id="resumeBtn" className="btn primary" onClick={handleStartPauseResume}>{currentRound >= ROUNDS.length ? 'Restart' : 'Start / Resume'}</button>
                    <button id="skipBtn" className="btn" onClick={handleSkipRound}>Skip round</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <h3 style={{ margin: '16px 4px 8px' }}>Your run</h3>
        <div id="gallery" className="gallery">
          {snapshots.map((snap, index) => (
            <div key={index} className="thumb">
              <header>
                <div>{ROUNDS[snap.roundIdx].label}</div>
                <button className="btn ghost" onClick={() => downloadDataUrl(snap.dataUrl, `drawing-${ROUNDS[snap.roundIdx].seconds}s.png`)}>Download</button>
              </header>
              <img alt={ROUNDS[snap.roundIdx].label} src={snap.dataUrl} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
