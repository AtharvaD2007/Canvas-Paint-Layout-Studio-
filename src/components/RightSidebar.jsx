import React from 'react';

const fmt = (secs) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

export default function RightSidebar({ recorderState, recordingDuration, recordingUrl, recordGrid, setRecordGrid, onStartRecording, onPauseRecording, onResumeRecording, onStopRecording, onExportPNG, gridType, setGridType, gridSize, setGridSize, gridColor, setGridColor, bgColor, setBgColor }) {
  const isActive = recorderState !== 'inactive';
  const isRecording = recorderState === 'recording';

  return (
    <div className="glass-sidebar-right">
      <div className="sidebar-section">
        <h3 className="section-title">Session Recorder</h3>
        <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-light)', borderRadius: '12px', padding: '16px', marginBottom: '16px', boxShadow: isActive ? 'var(--shadow-glow-record)' : 'none', transition: 'box-shadow 0.3s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Status</span>
            <div className="record-indicator">
              <div className={`dot-record ${isRecording ? 'recording' : recorderState === 'paused' ? 'paused' : ''}`}></div>
              <span style={{ color: isRecording ? 'var(--accent-rose)' : recorderState === 'paused' ? 'var(--accent-cyan)' : 'var(--color-text-muted)' }}>
                {isRecording ? 'Recording' : recorderState === 'paused' ? 'Paused' : 'Stopped'}
              </span>
            </div>
          </div>
          <div style={{ textAlign: 'center', margin: '12px 0' }}>
            <span style={{ fontSize: '2rem', fontFamily: 'monospace', fontWeight: '600', color: isActive ? 'var(--color-text)' : 'var(--color-text-dark)', letterSpacing: '0.05em' }}>
              {fmt(recordingDuration)}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '16px' }}>
            {!isActive ? (
              <button className="btn btn-primary" onClick={onStartRecording} style={{ width: '100%', justifyContent: 'center' }}>● Record Session</button>
            ) : (
              <>
                <button className="btn btn-primary" onClick={isRecording ? onPauseRecording : onResumeRecording} style={{ flex: 1, justifyContent: 'center' }}>
                  {isRecording ? '⏸ Pause' : '▶ Resume'}
                </button>
                <button className="btn btn-danger" onClick={onStopRecording} style={{ flex: 1, justifyContent: 'center' }}>■ Stop</button>
              </>
            )}
          </div>
        </div>

        <div className="option-row">
          <div className="option-info">
            <span>Record Grid Overlay</span>
            <span className="option-desc">Include lines in the video</span>
          </div>
          <label className="switch">
            <input type="checkbox" checked={recordGrid} onChange={e => setRecordGrid(e.target.checked)} />
            <span className="slider-switch"></span>
          </label>
        </div>

        {recordingUrl && (
          <a href={recordingUrl} download="paint-session.webm" className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '12px', textDecoration: 'none', textAlign: 'center' }}>
            ⬇ Download WebM Video
          </a>
        )}
      </div>

      <div className="sidebar-section">
        <h3 className="section-title">Grid Settings</h3>
        <div className="slider-group">
          <div className="slider-label"><span>Overlay Style</span></div>
          <select className="workspace-res-select" value={gridType} onChange={e => setGridType(e.target.value)}>
            <option value="none">None</option>
            <option value="grid">Grid Pattern</option>
            <option value="thirds">Rule of Thirds</option>
          </select>
        </div>
        {gridType === 'grid' && (
          <div className="slider-group">
            <div className="slider-label"><span>Grid Size</span><span className="slider-val">{gridSize}px</span></div>
            <input type="range" min="20" max="150" value={gridSize} onChange={e => setGridSize(parseInt(e.target.value))} />
          </div>
        )}
        {gridType !== 'none' && (
          <div className="slider-group">
            <div className="slider-label"><span>Grid Color</span></div>
            <select className="workspace-res-select" value={gridColor} onChange={e => setGridColor(e.target.value)}>
              <option value="rgba(255, 255, 255, 0.08)">Subtle Light (8%)</option>
              <option value="rgba(255, 255, 255, 0.18)">Medium Light (18%)</option>
              <option value="rgba(0, 0, 0, 0.15)">Subtle Dark (15%)</option>
              <option value="rgba(99, 102, 241, 0.25)">Indigo Neon (25%)</option>
            </select>
          </div>
        )}
      </div>

      <div className="sidebar-section">
        <h3 className="section-title">Backdrop Style</h3>
        <select className="workspace-res-select" value={bgColor} onChange={e => setBgColor(e.target.value)}>
          <option value="checkerboard">Checkerboard (Transparent)</option>
          <option value="#ffffff">Solid White</option>
          <option value="#f8fafc">Soft Off-White</option>
          <option value="#1e293b">Slate Gray</option>
          <option value="#090a0f">Pitch Black</option>
        </select>
      </div>

      <div className="sidebar-section" style={{ marginTop: 'auto' }}>
        <h3 className="section-title">Export</h3>
        <button className="btn btn-primary" onClick={onExportPNG} style={{ width: '100%', justifyContent: 'center' }}>⬇ Export PNG Artwork</button>
      </div>
    </div>
  );
}
