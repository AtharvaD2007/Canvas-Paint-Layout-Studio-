import React, { useState, useEffect, useRef } from 'react';
import Toolbar from './components/Toolbar';
import RightSidebar from './components/RightSidebar';
import CanvasWorkspace from './components/CanvasWorkspace';
import Telemetry from './components/Telemetry';

const DEFAULTS = {
  activeTool: 'pen', brushSize: 15, brushColor: '#6366f1', brushOpacity: 1.0,
  gridType: 'none', gridSize: 40, gridColor: 'rgba(255, 255, 255, 0.08)',
  bgColor: 'checkerboard', activeLayer: 'drawing', resolution: { width: 1280, height: 720 },
};

const ls = (key, fallback) => {
  const v = localStorage.getItem(`paint_${key}`);
  return v ? (typeof fallback === 'object' ? JSON.parse(v) : (typeof fallback === 'number' ? Number(v) : v)) : fallback;
};

export default function App() {
  const [tool, setTool] = useState(() => ls('activeTool', DEFAULTS.activeTool));
  const [brushSize, setBrushSize] = useState(() => ls('brushSize', DEFAULTS.brushSize));
  const [brushColor, setBrushColor] = useState(() => ls('brushColor', DEFAULTS.brushColor));
  const [brushOpacity, setBrushOpacity] = useState(() => ls('brushOpacity', DEFAULTS.brushOpacity));
  const [gridType, setGridType] = useState(() => ls('gridType', DEFAULTS.gridType));
  const [gridSize, setGridSize] = useState(() => ls('gridSize', DEFAULTS.gridSize));
  const [gridColor, setGridColor] = useState(() => ls('gridColor', DEFAULTS.gridColor));
  const [bgColor, setBgColor] = useState(() => ls('bgColor', DEFAULTS.bgColor));
  const [activeLayer, setActiveLayer] = useState(() => ls('activeLayer', DEFAULTS.activeLayer));
  const [resolution, setResolution] = useState(() => ls('resolution', DEFAULTS.resolution));

  const [strokeCount, setStrokeCount] = useState(0);
  const [fps, setFps] = useState(60);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [recorderState, setRecorderState] = useState('inactive');
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordingUrl, setRecordingUrl] = useState(null);
  const [recordGrid, setRecordGrid] = useState(false);

  const bgCanvasRef = useRef(null);
  const drawingCanvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const compositeCanvasRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const durationIntervalRef = useRef(null);
  const animFrameRef = useRef(null);
  const fpsCountRef = useRef(0);
  const fpsTimeRef = useRef(performance.now());

  useEffect(() => { localStorage.setItem('paint_activeTool', tool); }, [tool]);
  useEffect(() => { localStorage.setItem('paint_brushSize', brushSize); }, [brushSize]);
  useEffect(() => { localStorage.setItem('paint_brushColor', brushColor); }, [brushColor]);
  useEffect(() => { localStorage.setItem('paint_brushOpacity', brushOpacity); }, [brushOpacity]);
  useEffect(() => { localStorage.setItem('paint_gridType', gridType); }, [gridType]);
  useEffect(() => { localStorage.setItem('paint_gridSize', gridSize); }, [gridSize]);
  useEffect(() => { localStorage.setItem('paint_gridColor', gridColor); }, [gridColor]);
  useEffect(() => { localStorage.setItem('paint_bgColor', bgColor); }, [bgColor]);
  useEffect(() => { localStorage.setItem('paint_activeLayer', activeLayer); }, [activeLayer]);
  useEffect(() => { localStorage.setItem('paint_resolution', JSON.stringify(resolution)); }, [resolution]);

  // FPS + composite loop
  useEffect(() => {
    const loop = (ts) => {
      fpsCountRef.current++;
      const elapsed = ts - fpsTimeRef.current;
      if (elapsed >= 1000) {
        setFps(Math.round((fpsCountRef.current * 1000) / elapsed));
        fpsCountRef.current = 0;
        fpsTimeRef.current = ts;
      }
      if (recorderState !== 'inactive') {
        const comp = compositeCanvasRef.current;
        const bg = bgCanvasRef.current;
        const draw = drawingCanvasRef.current;
        const ov = overlayCanvasRef.current;
        if (comp && bg && draw) {
          const ctx = comp.getContext('2d');
          ctx.clearRect(0, 0, resolution.width, resolution.height);
          ctx.fillStyle = bgColor === 'checkerboard' ? '#090a0f' : bgColor;
          ctx.fillRect(0, 0, resolution.width, resolution.height);
          ctx.drawImage(bg, 0, 0);
          ctx.drawImage(draw, 0, 0);
          if (recordGrid && ov) ctx.drawImage(ov, 0, 0);
        }
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };
    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [recorderState, recordGrid, bgColor, resolution]);

  // Recording timer
  useEffect(() => {
    if (recorderState === 'recording') {
      durationIntervalRef.current = setInterval(() => setRecordingDuration(p => p + 1), 1000);
    } else {
      clearInterval(durationIntervalRef.current);
    }
    return () => clearInterval(durationIntervalRef.current);
  }, [recorderState]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const ctrl = navigator.platform.includes('Mac')
        ? e.metaKey
        : e.ctrlKey;

      if (ctrl && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        e.shiftKey ? handleRedo() : handleUndo();
      }

      if (ctrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undoStack, redoStack]);

  const getImageData = () => {
    const { width, height } = resolution;
    return {
      background: bgCanvasRef.current.getContext('2d').getImageData(0, 0, width, height),
      drawing: drawingCanvasRef.current.getContext('2d').getImageData(0, 0, width, height),
    };
  };

  const handleUndo = () => {
    if (!undoStack.length) return;
    setRedoStack(p => [...p, getImageData()]);
    const prev = undoStack[undoStack.length - 1];
    setUndoStack(p => p.slice(0, -1));
    bgCanvasRef.current.getContext('2d').putImageData(prev.background, 0, 0);
    drawingCanvasRef.current.getContext('2d').putImageData(prev.drawing, 0, 0);
    setStrokeCount(p => Math.max(0, p - 1));
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    setUndoStack(p => [...p, getImageData()]);
    const next = redoStack[redoStack.length - 1];
    setRedoStack(p => p.slice(0, -1));
    bgCanvasRef.current.getContext('2d').putImageData(next.background, 0, 0);
    drawingCanvasRef.current.getContext('2d').putImageData(next.drawing, 0, 0);
    setStrokeCount(p => p + 1);
  };

  const handleStartRecording = () => {
    const comp = compositeCanvasRef.current;
    if (!comp) return;
    recordedChunksRef.current = [];
    setRecordingUrl(null);
    setRecordingDuration(0);
    const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
    try {
      const rec = new MediaRecorder(comp.captureStream(30), mimeType ? { mimeType } : {});
      rec.ondataavailable = (e) => e.data?.size > 0 && recordedChunksRef.current.push(e.data);
      rec.onstop = () => setRecordingUrl(URL.createObjectURL(new Blob(recordedChunksRef.current, { type: 'video/webm' })));
      mediaRecorderRef.current = rec;
      rec.start(1000);
      setRecorderState('recording');
    } catch (err) {
      alert('Could not start recording. Check browser MediaRecorder support.');
    }
  };

  const handlePauseRecording = () => { mediaRecorderRef.current?.pause(); setRecorderState('paused'); };
  const handleResumeRecording = () => { mediaRecorderRef.current?.resume(); setRecorderState('recording'); };
  const handleStopRecording = () => { mediaRecorderRef.current?.stop(); setRecorderState('inactive'); };

  const handleClearActiveLayer = () => {
    const canvas = activeLayer === 'drawing' ? drawingCanvasRef.current : bgCanvasRef.current;
    if (!canvas) return;
    setUndoStack(p => [...p, getImageData()]);
    setRedoStack([]);
    canvas.getContext('2d').clearRect(0, 0, resolution.width, resolution.height);
  };

  const handleResetWorkspace = () => {
    if (!window.confirm('Reset workspace? This will erase all canvas drawings and settings.')) return;
    bgCanvasRef.current?.getContext('2d').clearRect(0, 0, resolution.width, resolution.height);
    drawingCanvasRef.current?.getContext('2d').clearRect(0, 0, resolution.width, resolution.height);
    setTool(DEFAULTS.activeTool); setBrushSize(DEFAULTS.brushSize); setBrushColor(DEFAULTS.brushColor);
    setBrushOpacity(DEFAULTS.brushOpacity); setGridType(DEFAULTS.gridType); setGridSize(DEFAULTS.gridSize);
    setGridColor(DEFAULTS.gridColor); setBgColor(DEFAULTS.bgColor); setActiveLayer(DEFAULTS.activeLayer);
    setResolution(DEFAULTS.resolution); setStrokeCount(0); setUndoStack([]); setRedoStack([]);
    setRecordingUrl(null); setRecordingDuration(0); setRecorderState('inactive');
    mediaRecorderRef.current?.stop();
    localStorage.clear();
  };

  const handleResolutionChange = (w, h) => {
    const data = getImageData();
    setUndoStack(p => [...p, data]);
    setRedoStack([]);
    setResolution({ width: w, height: h });
    setTimeout(() => {
      bgCanvasRef.current.getContext('2d').putImageData(data.background, 0, 0);
      drawingCanvasRef.current.getContext('2d').putImageData(data.drawing, 0, 0);
    }, 50);
  };

  const handleExportPNG = () => {
    const exp = document.createElement('canvas');
    exp.width = resolution.width; exp.height = resolution.height;
    const ctx = exp.getContext('2d');
    ctx.fillStyle = bgColor === 'checkerboard' ? '#ffffff' : bgColor;
    ctx.fillRect(0, 0, resolution.width, resolution.height);
    ctx.drawImage(bgCanvasRef.current, 0, 0);
    ctx.drawImage(drawingCanvasRef.current, 0, 0);
    const a = document.createElement('a');
    a.download = `artwork-${Date.now()}.png`;
    a.href = exp.toDataURL('image/png');
    a.click();
  };

  const toolbarProps = { activeTool: tool, setActiveTool: setTool, brushSize, setBrushSize, brushColor, setBrushColor, brushOpacity, setBrushOpacity, gridType, setGridType, gridSize, setGridSize, gridColor, setGridColor, bgColor, setBgColor, activeLayer, setActiveLayer, width: resolution.width, height: resolution.height, setResolution: handleResolutionChange, onResetWorkspace: handleResetWorkspace, onClearActiveLayer: handleClearActiveLayer };
  const canvasProps = { activeTool: tool, brushSize, brushColor, brushOpacity, gridType, gridSize, gridColor, bgColor, activeLayer, width: resolution.width, height: resolution.height, onStrokeAdded: () => setStrokeCount(p => p + 1), undoStack, redoStack, setUndoStack, setRedoStack, bgCanvasRef, drawingCanvasRef, overlayCanvasRef };
  const sidebarProps = { recorderState, recordingDuration, recordingUrl, recordGrid, setRecordGrid, onStartRecording: handleStartRecording, onPauseRecording: handlePauseRecording, onResumeRecording: handleResumeRecording, onStopRecording: handleStopRecording, onExportPNG: handleExportPNG, gridType, setGridType, gridSize, setGridSize, gridColor, setGridColor, bgColor, setBgColor };

  return (
    <div className="app-container">
      <canvas ref={compositeCanvasRef} width={resolution.width} height={resolution.height} style={{ display: 'none' }} />
      <header className="header">
        <div className="header-title">
          <span style={{ fontSize: '1.4rem' }}>🎨</span>
          <span>Canvas Paint Studio</span>
          <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>v1.2.0</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[['Undo', handleUndo, undoStack.length === 0, 'M3 7v6h6 M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13'],
          ['Redo', handleRedo, redoStack.length === 0, 'M21 7v6h-6 M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7']
          ].map(([label, fn, disabled, d]) => (
            <button key={label} className="btn" onClick={fn} disabled={disabled} style={{ opacity: disabled ? 0.4 : 1 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {d.split(' M').map((p, i) => <path key={i} d={i === 0 ? p : 'M' + p} />)}
              </svg>
              {label}
            </button>
          ))}
        </div>
      </header>
      <main className="main-content">
        <Toolbar {...toolbarProps} />
        <div className="canvas-viewport">
          <CanvasWorkspace {...canvasProps} />
        </div>
        <RightSidebar {...sidebarProps} />
      </main>
      <Telemetry strokeCount={strokeCount} activeTool={tool} activeLayer={activeLayer} fps={fps} recorderState={recorderState} recordingDuration={recordingDuration} />
    </div>
  );
}
