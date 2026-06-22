import React, { useRef, useEffect } from 'react';

export default function CanvasWorkspace({ activeTool, brushSize, brushColor, brushOpacity, gridType, gridSize, gridColor, bgColor, activeLayer, width, height, onStrokeAdded, setUndoStack, setRedoStack, bgCanvasRef, drawingCanvasRef, overlayCanvasRef }) {
  const points = useRef([]);
  const isDrawing = useRef(false);
  const airbrushTimer = useRef(null);
  const lastPos = useRef({ x: 0, y: 0 });

  const getCanvas = () => {
    const canvas = activeLayer === 'drawing' ? drawingCanvasRef.current : bgCanvasRef.current;
    return canvas ? { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true }) } : {};
  };

  const saveUndo = () => {
    const bg = bgCanvasRef.current, draw = drawingCanvasRef.current;
    if (!bg || !draw) return;
    setUndoStack(p => [...p, {
      background: bg.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height),
      drawing: draw.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height),
    }].slice(-50));
    setRedoStack([]);
  };

  const drawOverlay = (previewLine = null) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    if (gridType !== 'none') {
      ctx.beginPath();
      ctx.strokeStyle = gridColor;
      if (gridType === 'grid') {
        ctx.lineWidth = 1;
        for (let x = gridSize; x < width; x += gridSize) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
        for (let y = gridSize; y < height; y += gridSize) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      } else {
        ctx.lineWidth = 2;
        [width / 3, width * 2 / 3].forEach(x => { ctx.moveTo(x, 0); ctx.lineTo(x, height); });
        [height / 3, height * 2 / 3].forEach(y => { ctx.moveTo(0, y); ctx.lineTo(width, y); });
      }
      ctx.stroke();
    }

    if (previewLine) {
      ctx.beginPath();
      ctx.strokeStyle = activeTool === 'eraser' ? 'rgba(255,255,255,0.4)' : brushColor;
      ctx.lineWidth = brushSize;
      ctx.globalAlpha = brushOpacity;
      ctx.lineCap = 'round';
      ctx.moveTo(previewLine.sx, previewLine.sy);
      ctx.lineTo(previewLine.ex, previewLine.ey);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };

  useEffect(() => { drawOverlay(); }, [gridType, gridSize, gridColor, width, height]);

  const spray = (ctx, pos) => {
    ctx.fillStyle = brushColor;
    ctx.globalAlpha = brushOpacity;
    for (let i = 0; i < Math.max(10, brushSize * 0.8); i++) {
      const r = Math.random() * brushSize, a = Math.random() * Math.PI * 2;
      ctx.fillRect(pos.x + r * Math.cos(a), pos.y + r * Math.sin(a), 1.5, 1.5);
    }
  };

  const getPos = (e) => {
    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * width, y: ((e.clientY - rect.top) / rect.height) * height };
  };

  const onDown = (e) => {
    if (activeLayer === 'overlay') return;
    const { canvas, ctx } = getCanvas();
    if (!canvas) return;
    e.target.setPointerCapture(e.pointerId);
    isDrawing.current = true;
    const pos = getPos(e);
    points.current = [pos];
    lastPos.current = pos;
    saveUndo();

    if (activeTool === 'airbrush') {
      spray(ctx, pos);
      airbrushTimer.current = setInterval(() => spray(ctx, lastPos.current), 15);
    } else if (activeTool === 'pen' || activeTool === 'eraser') {
      ctx.lineWidth = brushSize; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = brushOpacity;
      ctx.globalCompositeOperation = activeTool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = activeTool === 'eraser' ? 'rgba(0,0,0,1)' : brushColor;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = activeTool === 'eraser' ? 'rgba(0,0,0,1)' : brushColor;
      ctx.fill();
    } else if (activeTool === 'line') {
      drawOverlay({ sx: pos.x, sy: pos.y, ex: pos.x, ey: pos.y });
    }
  };

  const onMove = (e) => {
    if (!isDrawing.current) return;
    const pos = getPos(e);
    lastPos.current = pos;
    const { ctx } = getCanvas();
    if (!ctx) return;

    if (activeTool === 'pen' || activeTool === 'eraser') {
      points.current.push(pos);
      const pts = points.current;
      ctx.lineWidth = brushSize; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = brushOpacity;
      ctx.globalCompositeOperation = activeTool === 'eraser' ? 'destination-out' : 'source-over';
      const [p0, p1, p2] = [pts[pts.length - 3] || pts[pts.length - 2], pts[pts.length - 2], pts[pts.length - 1]];
      ctx.beginPath();
      ctx.moveTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
      ctx.quadraticCurveTo(p1.x, p1.y, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
      ctx.stroke();
    } else if (activeTool === 'line') {
      const s = points.current[0];
      drawOverlay({ sx: s.x, sy: s.y, ex: pos.x, ey: pos.y });
    }
  };

  const onUp = (e) => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    e.target.releasePointerCapture(e.pointerId);
    clearInterval(airbrushTimer.current);
    airbrushTimer.current = null;

    if (activeTool === 'line') {
      const { canvas, ctx } = getCanvas();
      if (canvas && ctx) {
        const s = points.current[0], end = getPos(e);
        ctx.lineWidth = brushSize; ctx.lineCap = 'round'; ctx.globalAlpha = brushOpacity;
        ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = brushColor;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(end.x, end.y); ctx.stroke();
        drawOverlay();
      }
    }
    onStrokeAdded();
    points.current = [];
  };

  return (
    <div className={`canvas-container ${bgColor === 'checkerboard' ? 'checkerboard' : ''}`}
      style={{ width: '100%', maxWidth: `${width}px`, aspectRatio: `${width} / ${height}`, backgroundColor: bgColor !== 'checkerboard' ? bgColor : 'transparent' }}>
      <canvas ref={bgCanvasRef} width={width} height={height} className="canvas-layer background" />
      <canvas ref={drawingCanvasRef} width={width} height={height} className="canvas-layer drawing" />
      <canvas ref={overlayCanvasRef} width={width} height={height} className="canvas-layer overlay"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} />
    </div>
  );
}
