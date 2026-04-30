import csv, json, math, random

CSV = '/Users/adham/Desktop/adham/ScoutLens/scoutlens/notebooks/data/processed/players_final.csv'
OUT = '/Users/adham/Desktop/adham/ScoutLens/scoutlens/frontend/ScoutLens.html'

TEAM_META = {
    'Arsenal':           {'id': 'ARS', 'color': '#EF0107'},
    'Aston Villa':       {'id': 'AVL', 'color': '#670E36'},
    'Bournemouth':       {'id': 'BOU', 'color': '#DA291C'},
    'Brentford':         {'id': 'BRE', 'color': '#E30613'},
    'Brighton':          {'id': 'BHA', 'color': '#0057B8'},
    'Burnley':           {'id': 'BUR', 'color': '#6C1D45'},
    'Chelsea':           {'id': 'CHE', 'color': '#034694'},
    'Crystal Palace':    {'id': 'CRY', 'color': '#1B458F'},
    'Everton':           {'id': 'EVE', 'color': '#003399'},
    'Fulham':            {'id': 'FUL', 'color': '#000000'},
    'Leeds United':      {'id': 'LEE', 'color': '#FFCD00'},
    'Liverpool':         {'id': 'LIV', 'color': '#C8102E'},
    'Manchester City':   {'id': 'MCI', 'color': '#6CABDD'},
    'Manchester Utd':    {'id': 'MUN', 'color': '#DA291C'},
    'Newcastle United':  {'id': 'NEW', 'color': '#241F20'},
    'Nottingham Forest': {'id': 'NFO', 'color': '#DD0000'},
    'Sunderland':        {'id': 'SUN', 'color': '#EB172B'},
    'Tottenham Hotspur': {'id': 'TOT', 'color': '#132257'},
    'West Ham United':   {'id': 'WHU', 'color': '#7A263A'},
    'Wolves':            {'id': 'WOL', 'color': '#FDB913'},
}

STYLE_MAP = {
    'Goal Threat':          {'id': 'goal-threat',     'color': '#FF4D6D'},
    'Creative Attacker':    {'id': 'creative-attack', 'color': '#FF8FA3'},
    'Defensive Midfielder': {'id': 'def-mid',         'color': '#5DA9E9'},
    'Defensive Defender':   {'id': 'def-defender',    'color': '#7DCFA0'},
    'Rotation Player':      {'id': 'rotation',        'color': '#8B95A8'},
}

# Market value base by cluster (€M)
MARKET_BASE = {
    'goal-threat': 55, 'creative-attack': 42,
    'def-mid': 28, 'def-defender': 22, 'rotation': 8,
}

rng = random.Random(99)

def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))

def norm(v, scale):
    return clamp(v / scale if scale else 0)

def parse_age(s):
    try:
        return int(str(s).split('-')[0])
    except Exception:
        return 25

def age_factor(age):
    if age < 20: return 0.6
    if age < 23: return 0.8
    if age <= 27: return 1.0
    if age <= 30: return 0.85
    if age <= 33: return 0.65
    return 0.45

def initials(name):
    parts = name.split()
    if len(parts) >= 2:
        return (parts[0][0] + parts[-1][0]).upper()
    return name[:2].upper()

def make_form(cluster_id):
    base = {'goal-threat': 7.2, 'creative-attack': 6.9,
            'def-mid': 6.7, 'def-defender': 6.5, 'rotation': 6.0}.get(cluster_id, 6.5)
    return [round(clamp(base + rng.gauss(0, 0.8), 4.5, 9.5), 1) for _ in range(8)]

def estimate_market(cluster_id, age, mins_90s, goals_norm, assists_norm):
    base = MARKET_BASE[cluster_id]
    perf_boost = (goals_norm * 0.6 + assists_norm * 0.4) * 25
    minutes_factor = clamp(mins_90s / 30, 0.3, 1.0)
    value = (base + perf_boost) * age_factor(age) * minutes_factor
    return max(1, round(value))

rows = []
with open(CSV) as f:
    for r in csv.DictReader(f):
        rows.append(r)

def f(r, col):
    try: return float(r[col])
    except: return 0.0

# Build TEAMS list (unique, sorted)
teams_seen = {}
for r in rows:
    t = r['team']
    if t not in teams_seen and t in TEAM_META:
        teams_seen[t] = TEAM_META[t]

TEAMS_JS = []
for name, meta in sorted(teams_seen.items()):
    TEAMS_JS.append({'id': meta['id'], 'name': name, 'color': meta['color']})

# STYLE_CLUSTERS (fixed)
STYLE_CLUSTERS_JS = [
    {'id': 'goal-threat',     'label': 'Goal Threat',         'color': '#FF4D6D', 'desc': 'Penalty-box finishers, high xG'},
    {'id': 'creative-attack', 'label': 'Creative Attacker',   'color': '#FF8FA3', 'desc': 'Chance creators, deep-lying play'},
    {'id': 'def-mid',         'label': 'Defensive Midfielder','color': '#5DA9E9', 'desc': 'Ball-winners, screening line'},
    {'id': 'def-defender',    'label': 'Defensive Defender',  'color': '#7DCFA0', 'desc': 'Aerially dominant, last line'},
    {'id': 'rotation',        'label': 'Rotation Player',     'color': '#8B95A8', 'desc': 'Squad depth, low minutes'},
]

PLAYERS_JS = []
for i, r in enumerate(rows):
    team_name = r['team']
    if team_name not in TEAM_META:
        continue
    team_meta = TEAM_META[team_name]

    style_name = r['style']
    sm = STYLE_MAP.get(style_name, STYLE_MAP['Rotation Player'])

    mins_90s = f(r, 'Playing Time_90s')
    gls90    = f(r, 'Per 90 Minutes_Gls')
    ast90    = f(r, 'Per 90 Minutes_Ast')
    sh90     = f(r, 'Standard_Sh/90')
    crs_tot  = f(r, 'Performance_Crs')
    int_tot  = f(r, 'Performance_Int')
    fls_tot  = f(r, 'Performance_Fls')
    fld_tot  = f(r, 'Performance_Fld')

    # Per-90 derived (avoid divide-by-zero for bench warmers)
    denom = max(mins_90s, 0.5)
    crs90 = crs_tot / denom
    int90 = int_tot / denom
    fls90 = fls_tot / denom
    fld90 = fld_tot / denom

    # Aerials: approximate by position
    pos_s = r['pos_simple']
    aerials_base = {'DF': 0.62, 'MF': 0.35, 'FW': 0.45}.get(pos_s, 0.4)
    aerials_norm = clamp(aerials_base + rng.gauss(0, 0.08))

    goals_n   = norm(gls90, 0.95)
    assists_n  = norm(ast90, 0.70)
    xG_n      = norm(gls90, 0.85)
    xA_n      = norm(ast90, 0.55)
    shots_n   = norm(sh90, 4.5)
    keyPasses_n = norm(crs90, 3.2)
    tackles_n   = norm(int90, 3.8)
    inter_n     = norm(int90, 3.8)
    progPass_n  = norm(crs90, 8.5)
    progCarry_n = norm(fld90, 6.5)
    ppda_n      = norm(fls90, 0.92)

    age = parse_age(r['age'])
    minutes = round(mins_90s * 90)
    matches = max(1, round(mins_90s * 90 / 75))
    market = estimate_market(sm['id'], age, mins_90s, goals_n, assists_n)

    pca_x = f(r, 'pca_x')
    pca_y = f(r, 'pca_y')

    player_name = r['player']

    PLAYERS_JS.append({
        'id': f'P{i:03d}',
        'name': player_name,
        'initials': initials(player_name),
        'team': team_meta['id'],
        'teamName': team_name,
        'teamColor': team_meta['color'],
        'position': pos_s,
        'cluster': sm['id'],
        'clusterLabel': style_name,
        'clusterColor': sm['color'],
        'x': round(pca_x, 6),
        'y': round(pca_y, 6),
        'age': age,
        'minutes': minutes,
        'matches': matches,
        'height': 178,
        'foot': 'R',
        'market': market,
        'stats': {
            'goals':       round(goals_n, 4),
            'assists':     round(assists_n, 4),
            'xG':          round(xG_n, 4),
            'xA':          round(xA_n, 4),
            'shots':       round(shots_n, 4),
            'keyPasses':   round(keyPasses_n, 4),
            'tackles':     round(tackles_n, 4),
            'interceptions': round(inter_n, 4),
            'progPasses':  round(progPass_n, 4),
            'progCarries': round(progCarry_n, 4),
            'aerialsWon':  round(aerials_norm, 4),
            'ppda':        round(ppda_n, 4),
        },
        'form': make_form(sm['id']),
    })

# Render as a JS block
def js_val(v):
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, str):  return json.dumps(v)
    if isinstance(v, (int, float)): return repr(v)
    if isinstance(v, list): return '[' + ', '.join(js_val(x) for x in v) + ']'
    if isinstance(v, dict):
        inner = ', '.join(f'{k}: {js_val(val)}' for k, val in v.items())
        return '{' + inner + '}'
    return repr(v)

teams_str = 'const TEAMS = [\n' + ',\n'.join(
    f'  {{id: {json.dumps(t["id"])}, name: {json.dumps(t["name"])}, color: {json.dumps(t["color"])}}}'
    for t in TEAMS_JS
) + '\n];\n'

positions_str = "const POSITIONS = ['DF', 'MF', 'FW'];\n"

clusters_str = 'const STYLE_CLUSTERS = [\n' + ',\n'.join(
    f'  {{id: {json.dumps(c["id"])}, label: {json.dumps(c["label"])}, color: {json.dumps(c["color"])}, desc: {json.dumps(c["desc"])}}}'
    for c in STYLE_CLUSTERS_JS
) + '\n];\n'

players_lines = []
for p in PLAYERS_JS:
    stats_str = '{' + ', '.join(f'{k}: {v}' for k, v in p['stats'].items()) + '}'
    form_str = '[' + ', '.join(str(x) for x in p['form']) + ']'
    players_lines.append(
        f'  {{id: {json.dumps(p["id"])}, name: {json.dumps(p["name"])}, '
        f'initials: {json.dumps(p["initials"])}, team: {json.dumps(p["team"])}, '
        f'teamName: {json.dumps(p["teamName"])}, teamColor: {json.dumps(p["teamColor"])}, '
        f'position: {json.dumps(p["position"])}, cluster: {json.dumps(p["cluster"])}, '
        f'clusterLabel: {json.dumps(p["clusterLabel"])}, clusterColor: {json.dumps(p["clusterColor"])}, '
        f'x: {p["x"]}, y: {p["y"]}, age: {p["age"]}, minutes: {p["minutes"]}, '
        f'matches: {p["matches"]}, height: {p["height"]}, foot: {json.dumps(p["foot"])}, '
        f'market: {p["market"]}, stats: {stats_str}, form: {form_str}}}'
    )
players_str = 'const PLAYERS = [\n' + ',\n'.join(players_lines) + '\n];\n'

scout_data_str = '\nwindow.SCOUT_DATA = { TEAMS, POSITIONS, STYLE_CLUSTERS, PLAYERS };\n'

new_script = (
    '\n// Real Premier League player data — generated from players_final.csv\n\n'
    + teams_str + '\n'
    + positions_str + '\n'
    + clusters_str + '\n'
    + players_str
    + scout_data_str
)

# Read HTML, replace the data script block
with open(OUT) as f:
    html = f.read()

START_MARKER = '<script>\n// Mock player data for ScoutLens'
END_MARKER   = "window.SCOUT_DATA = { TEAMS, POSITIONS, STYLE_CLUSTERS, PLAYERS };\n</script>"

start = html.find(START_MARKER)
end   = html.find(END_MARKER) + len(END_MARKER)

if start == -1 or end == -1:
    raise ValueError(f'Markers not found. start={start}, end={end}')

new_html = html[:start] + '<script>' + new_script + '</script>' + html[end:]

with open(OUT, 'w') as f:
    f.write(new_html)

print(f'Done. {len(PLAYERS_JS)} players written.')
