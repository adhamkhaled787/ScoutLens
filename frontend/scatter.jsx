// Scatter plot component for ScoutLens

function Scatter({ players, selectedId, comparedIds, shortlistIds, onSelect, onHover, onCompareDrop, hiddenClusters, density }) {
  const svgRef = React.useRef(null);
  const [hovered, setHovered] = React.useState(null);
  const [tooltipPos, setTooltipPos] = React.useState({ x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(null);

  const W = 800, H = 540;
  const margin = { top: 28, right: 28, bottom: 36, left: 40 };
  const innerW = W - margin.left - margin.right;
  const innerH = H - margin.top - margin.bottom;

  // Domain
  const xMin = -0.7, xMax = 1.0;
  const yMin = -0.5, yMax = 1.0;
  const sx = (x) => margin.left + ((x - xMin) / (xMax - xMin)) * innerW;
  const sy = (y) => margin.top + (1 - (y - yMin) / (yMax - yMin)) * innerH;

  const xTicks = [-0.5, 0, 0.5, 1.0];
  const yTicks = [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1.0];

  const dotR = density === 'compact' ? 4 : density === 'comfy' ? 6 : 5;

  // Cluster counts (relative to FULL population — provided by parent via players prop already-filtered)
  // For legend we want all visible clusters in passed players
  const clusterCounts = React.useMemo(() => {
    const m = {};
    players.forEach(p => { m[p.cluster] = (m[p.cluster] || 0) + 1; });
    return m;
  }, [players]);

  const handleMouseMove = (e, p) => {
    const rect = svgRef.current.parentElement.getBoundingClientRect();
    setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setHovered(p);
    onHover && onHover(p);
  };

  const handleMouseLeaveDot = () => {
    setHovered(null);
    onHover && onHover(null);
  };

  // Drag-to-compare: mousedown on dot → start drag w/ ghost
  const handleMouseDown = (e, p) => {
    if (e.button !== 0) return;
    const startX = e.clientX, startY = e.clientY;
    let started = false;
    let ghost = null;

    const move = (ev) => {
      if (!started && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) {
        started = true;
        setDragging(p);
        ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.textContent = p.name;
        document.body.appendChild(ghost);
      }
      if (started && ghost) {
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
        // highlight drop targets
        document.querySelectorAll('.compare-slot').forEach(slot => {
          const r = slot.getBoundingClientRect();
          const inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
          slot.dataset.dragOver = inside ? 'true' : 'false';
        });
      }
    };
    const up = (ev) => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      if (ghost) { ghost.remove(); }
      if (started) {
        // find slot under cursor
        const slot = [...document.querySelectorAll('.compare-slot')].find(s => {
          const r = s.getBoundingClientRect();
          return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
        });
        document.querySelectorAll('.compare-slot').forEach(s => s.dataset.dragOver = 'false');
        if (slot) {
          const idx = Number(slot.dataset.slotIndex);
          onCompareDrop && onCompareDrop(p, idx);
        }
        setDragging(null);
      } else {
        // simple click
        onSelect(p);
      }
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    e.preventDefault();
  };

  return (
    <div className="scatter-wrap">
      <svg ref={svgRef} className="scatter-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
        {/* axes / grid */}
        <g className="scatter-bg-grid">
          {xTicks.map(t => (
            <line key={'x'+t} x1={sx(t)} x2={sx(t)} y1={margin.top} y2={H - margin.bottom} />
          ))}
          {yTicks.map(t => (
            <line key={'y'+t} y1={sy(t)} y2={sy(t)} x1={margin.left} x2={W - margin.right} />
          ))}
        </g>
        {/* primary axes */}
        <g stroke="var(--rule)" strokeWidth="1">
          <line x1={margin.left} x2={W - margin.right} y1={sy(0)} y2={sy(0)} />
          <line y1={margin.top} y2={H - margin.bottom} x1={sx(0)} x2={sx(0)} />
        </g>

        <g className="scatter-axis">
          {xTicks.map(t => (
            <text key={'tx'+t} x={sx(t)} y={H - margin.bottom + 16} textAnchor="middle">{t}</text>
          ))}
          {yTicks.map(t => (
            <text key={'ty'+t} x={margin.left - 8} y={sy(t) + 3} textAnchor="end">{t}</text>
          ))}
        </g>

        <text className="scatter-axis-label" x={W - margin.right} y={H - 10} textAnchor="end">DEFENSIVE → ATTACKING</text>
        <text className="scatter-axis-label" x={margin.left - 8} y={margin.top - 12} textAnchor="start">↑ FINAL THIRD ACTIVITY</text>

        {/* dots */}
        <g>
          {players.map(p => {
            const dim = hiddenClusters.has(p.cluster);
            const selected = p.id === selectedId;
            const compared = comparedIds.includes(p.id);
            const shortlisted = shortlistIds.has(p.id);
            const r = selected || compared ? dotR + 2 : dotR;
            return (
              <circle
                key={p.id}
                className="dot"
                cx={sx(p.x)} cy={sy(p.y)}
                r={r}
                fill={p.clusterColor}
                fillOpacity={dim ? 0.18 : 0.78}
                data-dim={dim ? 'true' : 'false'}
                data-selected={selected ? 'true' : 'false'}
                data-compared={compared ? 'true' : 'false'}
                data-shortlisted={shortlisted ? 'true' : 'false'}
                onMouseEnter={(e) => !dim && handleMouseMove(e, p)}
                onMouseMove={(e) => !dim && handleMouseMove(e, p)}
                onMouseLeave={handleMouseLeaveDot}
                onMouseDown={(e) => !dim && handleMouseDown(e, p)}
              />
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <ScatterLegend clusters={window.SCOUT_DATA.STYLE_CLUSTERS}
                     counts={clusterCounts}
                     hidden={hiddenClusters}
                     onToggle={(id) => {
                       const next = new Set(hiddenClusters);
                       if (next.has(id)) next.delete(id); else next.add(id);
                       window.dispatchEvent(new CustomEvent('cluster-toggle', { detail: { hidden: next } }));
                     }} />

      {/* Tooltip */}
      {hovered && !hiddenClusters.has(hovered.cluster) && !dragging && (
        <div className="scatter-tooltip" style={{ left: tooltipPos.x, top: tooltipPos.y }}>
          <div className="tt-name">{hovered.name}</div>
          <div className="tt-meta">{hovered.position} · {hovered.teamName} · AGE {hovered.age}</div>
          <div className="tt-stats">
            <span className="k">CLUSTER</span><span className="v" style={{color: hovered.clusterColor}}>{hovered.clusterLabel}</span>
            <span className="k">MINUTES</span><span className="v">{hovered.minutes}</span>
            <span className="k">xG/90</span><span className="v">{(hovered.stats.xG * 1.2).toFixed(2)}</span>
            <span className="k">xA/90</span><span className="v">{(hovered.stats.xA * 0.6).toFixed(2)}</span>
          </div>
          <div className="tt-cta">CLICK TO PROFILE · DRAG TO COMPARE</div>
        </div>
      )}
    </div>
  );
}

function ScatterLegend({ clusters, counts, hidden, onToggle }) {
  return (
    <div className="scatter-legend">
      <div className="lh">Playing Style · {Object.values(counts).reduce((a,b)=>a+b,0)} players</div>
      {clusters.map(c => (
        <div key={c.id} className="li" data-disabled={hidden.has(c.id) ? 'true' : 'false'}
             onClick={() => onToggle(c.id)}>
          <span className="swatch" style={{background: c.color}}></span>
          <span>{c.label}</span>
          <span className="li-count">{counts[c.id] || 0}</span>
        </div>
      ))}
    </div>
  );
}

window.Scatter = Scatter;
