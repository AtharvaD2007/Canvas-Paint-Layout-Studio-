import React, { useState, useEffect } from 'react';

const fmt = (secs) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

export default function Telemetry({ strokeCount, activeTool, activeLayer, fps, recorderState, recordingDuration }) {
  const [memory, setMemory] = useState('N/A');

  useEffect(() => {
    const update = () => {
      const mem = window.performance?.memory;
      setMemory(mem ? `${(mem.usedJSHeapSize / 1048576).toFixed(1)} MB` : 'N/A (Chrome only)');
    };
    update();
    const id = setInterval(update, 2000);
    return () => clearInterval(id);
  }, []);

  const isActive = recorderState !== 'inactive';

  return (
    <footer className="footer-telemetry">
      <div className="telemetry-group">
        <div className="telemetry-item">
          <span className="telemetry-label">Tool:</span>
          <span className="badge badge-indigo" style={{ textTransform: 'capitalize' }}>{activeTool}</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">Layer:</span>
          <span className="badge" style={{ textTransform: 'capitalize', backgroundColor: 'rgba(255,255,255,0.06)' }}>{activeLayer} Layer</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">Strokes:</span>
          <span className="telemetry-value">{strokeCount}</span>
        </div>
      </div>
      <div className="telemetry-group">
        <div className="telemetry-item">
          <span className="telemetry-label">Session Video:</span>
          <span className="telemetry-value" style={{ color: isActive ? 'var(--accent-rose)' : 'inherit' }}>
            {isActive ? `${fmt(recordingDuration)} (${recorderState})` : 'Inactive'}
          </span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">Memory:</span>
          <span className="telemetry-value">{memory}</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">FPS:</span>
          <span className="telemetry-value" style={{ color: fps >= 55 ? 'var(--accent-green)' : fps >= 30 ? 'var(--accent-cyan)' : 'var(--accent-rose)' }}>{fps} FPS</span>
        </div>
      </div>
    </footer>
  );
}
