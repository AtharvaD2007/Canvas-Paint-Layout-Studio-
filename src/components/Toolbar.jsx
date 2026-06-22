import React from 'react';

const PRESETS = ['#ffffff', '#64748b', '#ef4444', '#f97316', '#f59e0b', '#10b981',
  '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#090a0f'];

const TOOLS = [
  { id: 'pen', label: 'Pen', d: 'M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z' },
  { id: 'airbrush', label: 'Airbrush', circles: [[12, 12, 3], [6, 6, 1], [18, 6, 1], [6, 18, 1], [18, 18, 1], [12, 5, 1.5], [12, 19, 1.5], [5, 12, 1.5], [19, 12, 1.5]] },
  { id: 'eraser', label: 'Eraser', d: 'm7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21Z M22 21H7 m-17-10 9 9' },
  { id: 'line', label: 'Line', d: 'M5 19L19 5', circles: [[5, 19, 2], [19, 5, 2]] },
];

export default function Toolbar({ activeTool, setActiveTool, brushSize, setBrushSize, brushColor, setBrushColor, brushOpacity, setBrushOpacity, activeLayer, setActiveLayer, width, height, setResolution, onResetWorkspace, onClearActiveLayer }) {
  return (
    <div className="glass-sidebar">
      <div className="sidebar-section">
        <h3 className="section-title">Tools</h3>
        <div className="tool-grid">
          {TOOLS.map(({ id, label, key, d, circles }) => (
            <button key={id} className={`btn-tool ${activeTool === id ? 'active' : ''}`} onClick={() => setActiveTool(id)} title={`${label} (${key})`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {d?.split(' M').map((p, i) => <path key={i} d={i === 0 ? p : 'M' + p} />)}
                {circles?.map(([cx, cy, r]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} />)}
              </svg>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <h3 className="section-title">Brush Settings</h3>
        {[['Size', brushSize, setBrushSize, 1, 100, v => `${v}px`, v => parseInt(v)],
        ['Opacity', Math.round(brushOpacity * 100), v => setBrushOpacity(v / 100), 0, 100, v => `${v}%`, v => parseFloat(v)]
        ].map(([label, val, set, min, max, fmt, parse]) => (
          <div className="slider-group" key={label}>
            <div className="slider-label"><span>{label}</span><span className="slider-val">{fmt(val)}</span></div>
            <input type="range" min={min} max={max} value={val} onChange={e => set(parse(e.target.value))} />
          </div>
        ))}
        <div style={{ marginTop: '12px' }}>
          <span className="slider-label" style={{ marginBottom: '8px' }}>Color Swatches</span>
          <div className="swatch-grid">
            {PRESETS.map(c => <button key={c} className={`color-swatch ${brushColor === c ? 'active' : ''}`} style={{ backgroundColor: c }} onClick={() => setBrushColor(c)} title={c} />)}
          </div>
          <div className="custom-color-picker">
            <input type="color" className="custom-color-input" value={brushColor.startsWith('#') ? brushColor : '#ffffff'} onChange={e => setBrushColor(e.target.value)} />
            <input type="text" className="custom-color-hex" value={brushColor} onChange={e => setBrushColor(e.target.value)} placeholder="#ffffff" />
          </div>
        </div>
      </div>

      <div className="sidebar-section">
        <h3 className="section-title">Layers</h3>
        <div className="layer-list">
          {['drawing', 'background'].map(layer => (
            <div key={layer} className={`layer-item ${activeLayer === layer ? 'active' : ''}`} onClick={() => setActiveLayer(layer)}>
              <div className="layer-details"><div className="layer-indicator"></div><span style={{ textTransform: 'capitalize' }}>{layer} Layer</span></div>
              {activeLayer === layer && <span className="badge badge-indigo">Active</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-section" style={{ marginTop: 'auto' }}>
        <h3 className="section-title">Workspace Config</h3>
        <div className="slider-group" style={{ marginBottom: '16px' }}>
          <div className="slider-label"><span>Resolution</span></div>
          <select className="workspace-res-select" value={`${width}x${height}`} onChange={e => { const [w, h] = e.target.value.split('x').map(Number); setResolution(w, h); }}>
            <option value="1280x720">720p HD (1280 × 720)</option>
            <option value="1920x1080">1080p FHD (1920 × 1080)</option>
            <option value="1000x1000">Square (1000 × 1000)</option>
            <option value="800x600">Compact SVGA (800 × 600)</option>
          </select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button className="btn btn-danger" onClick={onClearActiveLayer} style={{ justifyContent: 'center' }}>Clear Active Layer</button>
          <button className="btn" onClick={onResetWorkspace} style={{ justifyContent: 'center' }}>Reset Workspace</button>
        </div>
      </div>
    </div>
  );
}
