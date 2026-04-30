// Player profile panel: bio, pizza/radar, form, similar players

const STAT_DEFS_BASIC = [
  { key: 'goals', label: 'Goals', perGame: 0.95 },
  { key: 'assists', label: 'Assists', perGame: 0.7 },
  { key: 'shots', label: 'Shots', perGame: 4.5 },
  { key: 'keyPasses', label: 'Key Passes', perGame: 3.2 },
  { key: 'tackles', label: 'Tackles', perGame: 3.8 },
  { key: 'aerialsWon', label: 'Aerials Won', perGame: 4.0 },
];

const STAT_DEFS_ADVANCED = [
  { key: 'xG', label: 'xG/90', perGame: 0.85 },
  { key: 'xA', label: 'xA/90', perGame: 0.55 },
  { key: 'shots', label: 'NPxG/90', perGame: 0.78 },
  { key: 'keyPasses', label: 'SCA/90', perGame: 5.5 },
  { key: 'progPasses', label: 'Prog Passes/90', perGame: 8.5 },
  { key: 'progCarries', label: 'Prog Carries/90', perGame: 6.5 },
  { key: 'tackles', label: 'Tkl+Int/90', perGame: 5.2 },
  { key: 'interceptions', label: 'Recoveries/90', perGame: 7.5 },
  { key: 'aerialsWon', label: 'Aerials/90', perGame: 4.6 },
  { key: 'ppda', label: 'Press Effi.', perGame: 0.92 },
];

function PlayerProfile({ player, onAddShortlist, onCompare, isShortlisted, comparedIds, statMode, profileLayout, allPlayers }) {
  if (!player) {
    return (
      <div className="profile-empty">
        <div>
          <div className="pe-num">∅</div>
          <div className="pe-label">Select a player from the<br/>scatter to inspect their profile</div>
        </div>
      </div>
    );
  }

  const isAdvanced = statMode === 'advanced';
  const statDefs = isAdvanced ? STAT_DEFS_ADVANCED : STAT_DEFS_BASIC;

  // Find similar players: same cluster, closest in (x,y)
  const similar = React.useMemo(() => {
    return allPlayers
      .filter(p => p.id !== player.id && p.cluster === player.cluster)
      .map(p => ({ p, d: Math.hypot(p.x - player.x, p.y - player.y) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 4)
      .map(o => o.p);
  }, [player.id, allPlayers]);

  return (
    <div className="profile" key={player.id}>
      {/* Hero */}
      <div className="profile-hero">
        <div className="player-avatar" style={{borderColor: player.clusterColor}}>{player.initials}</div>
        <div>
          <div className="player-id">{player.id} · {player.position}</div>
          <h1 className="player-name">{player.name}</h1>
          <div className="player-tags">
            <span className="tag cluster">{player.clusterLabel}</span>
            <span className="tag outline">{player.teamName}</span>
            <span className="tag outline">€{player.market}M</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="profile-actions">
        <button className={`btn ${isShortlisted ? '' : 'primary'}`} onClick={() => onAddShortlist(player)}>
          {isShortlisted ? '✓ SHORTLISTED' : '+ SHORTLIST'}
        </button>
        <button className="btn" onClick={() => onCompare(player)}
                disabled={comparedIds.includes(player.id)}>
          ⇌ ADD TO COMPARE
        </button>
        <button className="btn ghost">↗ FULL REPORT</button>
      </div>

      {/* Bio */}
      <div className="profile-section">
        <h3>Vital Stats <span className="ct">2025/26 SEASON</span></h3>
        <div className="bio-grid">
          <div><div className="k">Age</div><div className="v tnum">{player.age}</div></div>
          <div><div className="k">Height</div><div className="v tnum">{player.height}<span className="unit">CM</span></div></div>
          <div><div className="k">Foot</div><div className="v">{player.foot === 'L' ? 'Left' : player.foot === 'R' ? 'Right' : 'Both'}</div></div>
          <div><div className="k">Position</div><div className="v">{player.position}</div></div>
          <div><div className="k">Matches</div><div className="v tnum">{player.matches}</div></div>
          <div><div className="k">Minutes</div><div className="v tnum">{player.minutes.toLocaleString()}</div></div>
          <div><div className="k">Mins/Match</div><div className="v tnum">{Math.round(player.minutes / Math.max(1,player.matches))}</div></div>
          <div><div className="k">Market</div><div className="v tnum">€{player.market}<span className="unit">M</span></div></div>
        </div>
      </div>

      {/* Pizza / radar */}
      <div className="profile-section">
        <h3>Performance Profile <span className="ct">PERCENTILE VS POSITION · {isAdvanced ? 'ADVANCED' : 'BASIC'}</span></h3>
        <PizzaChart player={player} statDefs={statDefs} />
      </div>

      {/* Form */}
      <div className="profile-section">
        <h3>Recent Form <span className="ct">LAST {player.form.length} MATCHES · MATCH RATING</span></h3>
        <div className="form-row">
          {player.form.map((r, i) => {
            const h = (r / 10) * 100;
            const hi = r >= 7.5;
            const lo = r < 6;
            return (
              <div key={i} className="form-bar"
                   data-rating={hi ? 'hi' : lo ? 'lo' : 'md'}
                   style={{ height: `${h}%`, animation: `growBar ${300 + i*40}ms ease` }}>
                <span className="fb-num">{r.toFixed(1)}</span>
              </div>
            );
          })}
        </div>
        <style>{`@keyframes growBar { from { transform: scaleY(0); transform-origin: bottom; } }`}</style>
      </div>

      {/* Similar */}
      <div className="profile-section">
        <h3>Similar Profiles <span className="ct">SAME STYLE CLUSTER</span></h3>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: 8}}>
          {similar.map(p => (
            <div key={p.id}
                 onClick={() => window.dispatchEvent(new CustomEvent('select-player', { detail: p.id }))}
                 style={{
                   padding: 10,
                   border: '1px solid var(--rule-soft)',
                   cursor: 'pointer',
                   display: 'grid',
                   gridTemplateColumns: '32px 1fr',
                   gap: 10,
                   alignItems: 'center',
                 }}>
              <div style={{
                width: 32, height: 32,
                background: 'var(--ink)',
                color: p.clusterColor,
                display: 'grid', placeItems: 'center',
                fontWeight: 900, fontSize: 11, letterSpacing: '-0.04em',
                fontFamily: 'Archivo, sans-serif',
              }}>{p.initials}</div>
              <div>
                <div style={{fontWeight:700, fontSize:13, letterSpacing:'-0.005em'}}>{p.name}</div>
                <div style={{fontFamily:'JetBrains Mono, monospace', fontSize:9, textTransform:'uppercase', letterSpacing:'0.12em', color:'var(--muted)', marginTop:2}}>
                  {p.position} · {p.teamName}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Pizza chart (radar with filled wedges)
function PizzaChart({ player, statDefs }) {
  const size = 280;
  const cx = size / 2, cy = size / 2;
  const Rmax = size / 2 - 24;
  const n = statDefs.length;
  const sliceAngle = (2 * Math.PI) / n;

  // Animate values from 0
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    setT(0);
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / 600);
      const eased = 1 - Math.pow(1 - k, 3);
      setT(eased);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [player.id]);

  // Color: if percentile high, accent; med, ink; low, hot
  const wedgeColor = (v) => {
    if (v >= 0.75) return 'var(--accent)';
    if (v >= 0.5) return 'var(--ink)';
    if (v >= 0.3) return 'var(--muted)';
    return 'var(--hot)';
  };

  return (
    <div className="pizza-wrap">
      <svg className="pizza-svg" viewBox={`0 0 ${size} ${size}`}>
        {/* concentric guides */}
        {[0.25, 0.5, 0.75, 1].map((r, i) => (
          <circle key={i} cx={cx} cy={cy} r={Rmax * r}
                  fill="none" stroke="var(--rule-soft)" strokeWidth="0.5"
                  strokeDasharray={r === 1 ? 'none' : '2 3'} />
        ))}
        {/* radial spokes */}
        {statDefs.map((s, i) => {
          const a = -Math.PI / 2 + i * sliceAngle;
          const x2 = cx + Math.cos(a) * Rmax;
          const y2 = cy + Math.sin(a) * Rmax;
          return <line key={'sp'+i} x1={cx} y1={cy} x2={x2} y2={y2} stroke="var(--rule-soft)" strokeWidth="0.5" />;
        })}
        {/* wedges */}
        {statDefs.map((s, i) => {
          const v = (player.stats[s.key] || 0) * t;
          const r = Rmax * v;
          const a0 = -Math.PI / 2 + i * sliceAngle - sliceAngle/2 + 0.04;
          const a1 = -Math.PI / 2 + i * sliceAngle + sliceAngle/2 - 0.04;
          const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
          const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
          const path = `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z`;
          return (
            <path key={'w'+i} d={path}
                  fill={wedgeColor(player.stats[s.key])}
                  fillOpacity={0.85}
                  stroke="var(--panel)"
                  strokeWidth="1" />
          );
        })}
        {/* labels */}
        {statDefs.map((s, i) => {
          const a = -Math.PI / 2 + i * sliceAngle;
          const lx = cx + Math.cos(a) * (Rmax + 14);
          const ly = cy + Math.sin(a) * (Rmax + 14);
          return (
            <text key={'lb'+i} x={lx} y={ly}
                  textAnchor="middle" dominantBaseline="middle"
                  style={{fontFamily:'JetBrains Mono', fontSize:8, letterSpacing:'0.08em', textTransform:'uppercase'}}
                  fill="var(--muted)">
              {String(i+1).padStart(2, '0')}
            </text>
          );
        })}
      </svg>

      <div className="pizza-legend">
        {statDefs.map((s, i) => {
          const pct = Math.round((player.stats[s.key] || 0) * 100);
          const val = ((player.stats[s.key] || 0) * s.perGame).toFixed(2);
          return (
            <div key={s.key} className="pl-row">
              <span className="pl-num">{i+1}</span>
              <span className="pl-key">{s.label}</span>
              <span className="pl-val" style={{color: pct >= 75 ? 'var(--ink)' : pct < 30 ? 'var(--hot)' : 'var(--ink)'}}>
                {val} <span style={{color:'var(--muted)', fontSize:9}}>· {pct}%</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

window.PlayerProfile = PlayerProfile;
