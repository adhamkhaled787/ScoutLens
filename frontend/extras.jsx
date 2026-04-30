// Compare drawer + shortlist modal + stats table + toast

function CompareDrawer({ comparedPlayers, onRemove, onClear, statMode, open, onToggle }) {
  const slots = [0, 1, 2];
  const isAdvanced = statMode === 'advanced';
  const statDefs = isAdvanced
    ? [{key:'xG', l:'xG/90', m:0.85}, {key:'xA', l:'xA/90', m:0.55}, {key:'progPasses', l:'PRG PASS', m:8.5}, {key:'progCarries', l:'PRG CARRY', m:6.5}, {key:'tackles', l:'TKL+INT', m:5.2}, {key:'aerialsWon', l:'AERIAL', m:4.6}, {key:'ppda', l:'PRESS EFF', m:0.92}]
    : [{key:'goals', l:'GOALS', m:0.95}, {key:'assists', l:'ASSISTS', m:0.7}, {key:'shots', l:'SHOTS', m:4.5}, {key:'keyPasses', l:'KEY PASS', m:3.2}, {key:'tackles', l:'TACKLES', m:3.8}, {key:'aerialsWon', l:'AERIAL W', m:4.0}];

  // Determine "best" for each stat among filled slots
  const bestPerStat = {};
  statDefs.forEach(s => {
    let best = -Infinity, bestId = null;
    comparedPlayers.forEach(p => {
      if (p && p.stats[s.key] > best) { best = p.stats[s.key]; bestId = p.id; }
    });
    bestPerStat[s.key] = bestId;
  });

  return (
    <div className="compare-drawer" data-open={open ? 'true' : 'false'}>
      <div className="compare-drawer-handle" onClick={onToggle}>
        <div className="cdh-l">
          <h3>Compare</h3>
          <span className="ct">{comparedPlayers.filter(Boolean).length} / 3 PLAYERS · DRAG DOTS HERE</span>
        </div>
        <div style={{display:'flex', gap:8}}>
          {comparedPlayers.filter(Boolean).length > 0 && (
            <button className="btn ghost" onClick={(e) => { e.stopPropagation(); onClear(); }}>CLEAR</button>
          )}
          <button className="btn ghost">{open ? '▼' : '▲'} {open ? 'COLLAPSE' : 'EXPAND'}</button>
        </div>
      </div>

      <div className="compare-drawer-body">
        {slots.map(i => {
          const p = comparedPlayers[i];
          if (!p) {
            return (
              <div key={i} className="compare-slot" data-slot-index={i} data-filled="false">
                SLOT {i+1}<br/>DROP A PLAYER
              </div>
            );
          }
          return (
            <div key={p.id} className="compare-slot" data-slot-index={i} data-filled="true">
              <button className="compare-slot-x" onClick={() => onRemove(i)}>✕</button>
              <div className="compare-card-head">
                <div className="ca-av">{p.initials}</div>
                <div>
                  <div className="ca-name">{p.name}</div>
                  <div className="ca-meta">{p.position} · {p.teamName} · AGE {p.age}</div>
                </div>
              </div>
              <div className="compare-card-stats">
                {statDefs.map(s => {
                  const val = ((p.stats[s.key] || 0) * s.m).toFixed(2);
                  const w = (p.stats[s.key] || 0) * 100;
                  const isBest = bestPerStat[s.key] === p.id && comparedPlayers.filter(Boolean).length > 1;
                  return (
                    <div key={s.key} className="compare-stat-row" data-best={isBest ? 'true' : 'false'}>
                      <span className="csk">{s.l}</span>
                      <span className="csb"><i style={{width: w + '%'}}></i></span>
                      <span className="csv">{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Shortlist sidebar ─────────────────────────────────────────────
function ShortlistModal({ players, shortlistIds, onRemove, onSelect, onClose }) {
  const list = players.filter(p => shortlistIds.has(p.id));

  return (
    <>
      <div className="shortlist-modal-bg" onClick={onClose}></div>
      <div className="shortlist-modal">
        <div className="shortlist-head">
          <div>
            <h2>Shortlist</h2>
            <div style={{fontFamily:'JetBrains Mono', fontSize:10, textTransform:'uppercase', letterSpacing:'0.14em', color:'var(--muted)', marginTop:4}}>
              {list.length} {list.length === 1 ? 'PLAYER' : 'PLAYERS'} · WATCHING
            </div>
          </div>
          <button className="btn ghost" onClick={onClose}>✕ CLOSE</button>
        </div>

        {list.length === 0 ? (
          <div className="shortlist-empty">
            <div style={{fontSize:60, color:'var(--rule-soft)', fontFamily:'JetBrains Mono', fontWeight:200}}>∅</div>
            <div style={{fontFamily:'JetBrains Mono', fontSize:10, textTransform:'uppercase', letterSpacing:'0.16em', color:'var(--muted)'}}>
              No players shortlisted
            </div>
            <div style={{fontSize:13, color:'var(--muted)', maxWidth:240, lineHeight:1.5}}>
              Click any player and tap <span className="kbd">+ SHORTLIST</span> to track them.
            </div>
          </div>
        ) : (
          <div className="shortlist-list">
            {list.map(p => (
              <div key={p.id} className="shortlist-row" onClick={() => { onSelect(p); onClose(); }}>
                <div className="sa">{p.initials}</div>
                <div>
                  <div className="sn">{p.name}</div>
                  <div className="sm">{p.position} · {p.teamName} · AGE {p.age} · €{p.market}M</div>
                </div>
                <button className="sx" onClick={(e) => { e.stopPropagation(); onRemove(p.id); }}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─── Stats table ───────────────────────────────────────────────────
function StatsTable({ players, selectedId, onSelect, statMode }) {
  const [sort, setSort] = React.useState({ key: 'minutes', dir: -1 });

  const isAdvanced = statMode === 'advanced';

  const cols = isAdvanced
    ? [
        { k: 'name', l: 'Player', kind: 't' },
        { k: 'team', l: 'Team', kind: 'team' },
        { k: 'position', l: 'Pos', kind: 't' },
        { k: 'age', l: 'Age', kind: 'n' },
        { k: 'minutes', l: 'Mins', kind: 'n' },
        { k: 'cluster', l: 'Style', kind: 'c' },
        { k: 'xG', l: 'xG/90', kind: 's', m: 0.85 },
        { k: 'xA', l: 'xA/90', kind: 's', m: 0.55 },
        { k: 'progPasses', l: 'Prg P', kind: 's', m: 8.5 },
        { k: 'progCarries', l: 'Prg C', kind: 's', m: 6.5 },
        { k: 'tackles', l: 'Tkl+I', kind: 's', m: 5.2 },
        { k: 'aerialsWon', l: 'AerW%', kind: 's', m: 100 },
      ]
    : [
        { k: 'name', l: 'Player', kind: 't' },
        { k: 'team', l: 'Team', kind: 'team' },
        { k: 'position', l: 'Pos', kind: 't' },
        { k: 'age', l: 'Age', kind: 'n' },
        { k: 'matches', l: 'Apps', kind: 'n' },
        { k: 'minutes', l: 'Mins', kind: 'n' },
        { k: 'cluster', l: 'Style', kind: 'c' },
        { k: 'goals', l: 'G', kind: 's', m: 0.95 * 38 },
        { k: 'assists', l: 'A', kind: 's', m: 0.7 * 38 },
        { k: 'shots', l: 'Sh/90', kind: 's', m: 4.5 },
        { k: 'keyPasses', l: 'KP/90', kind: 's', m: 3.2 },
        { k: 'market', l: '€M', kind: 'n' },
      ];

  const sorted = React.useMemo(() => {
    const arr = [...players];
    arr.sort((a, b) => {
      let av, bv;
      if (sort.key in a.stats) { av = a.stats[sort.key]; bv = b.stats[sort.key]; }
      else { av = a[sort.key]; bv = b[sort.key]; }
      if (typeof av === 'string') return av.localeCompare(bv) * sort.dir;
      return ((av || 0) - (bv || 0)) * sort.dir;
    });
    return arr.slice(0, 100);
  }, [players, sort]);

  const setSortKey = (k) => {
    if (sort.key === k) setSort({ key: k, dir: -sort.dir });
    else setSort({ key: k, dir: -1 });
  };

  return (
    <div className="stats-scroll">
      <table className="stats-table">
        <thead>
          <tr>
            {cols.map(c => (
              <th key={c.k}
                  data-sort={sort.key === c.k ? (sort.dir === -1 ? 'desc' : 'asc') : ''}
                  onClick={() => setSortKey(c.k)}>
                {c.l} {sort.key === c.k && (sort.dir === -1 ? '↓' : '↑')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(p => (
            <tr key={p.id} className="player-row"
                data-selected={p.id === selectedId ? 'true' : 'false'}
                onClick={() => onSelect(p)}>
              {cols.map(c => {
                if (c.k === 'name') return <td key={c.k} className="name-cell">{p.name}</td>;
                if (c.k === 'team') return <td key={c.k} className="team-cell">{p.team}</td>;
                if (c.k === 'position') return <td key={c.k} className="num-cell">{p.position}</td>;
                if (c.k === 'cluster') return (
                  <td key={c.k} className="cluster-cell">
                    <span className="cluster-dot" style={{background: p.clusterColor}}></span>
                    {p.clusterLabel.split(' ')[0]}
                  </td>
                );
                if (c.kind === 'n') return <td key={c.k} className="num-cell">{(p[c.k] || 0).toLocaleString()}</td>;
                if (c.kind === 's') {
                  const v = (p.stats[c.k] || 0) * c.m;
                  const display = c.k === 'aerialsWon' && c.m === 100
                    ? Math.round(v) + '%'
                    : (c.m >= 38 ? Math.round(v) : v.toFixed(2));
                  return <td key={c.k} className="num-cell">{display}</td>;
                }
                return <td key={c.k}>{p[c.k]}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Toast ─────────────────────────────────────────────────────────
function Toast({ id, mark, msg, onDone }) {
  const [exiting, setExiting] = React.useState(false);
  React.useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 2400);
    const t2 = setTimeout(onDone, 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  return (
    <div className={'toast' + (exiting ? ' exit' : '')}>
      <span className="toast-mark">{mark}</span>
      <span className="toast-msg">{msg}</span>
    </div>
  );
}

window.CompareDrawer = CompareDrawer;
window.ShortlistModal = ShortlistModal;
window.StatsTable = StatsTable;
window.Toast = Toast;
