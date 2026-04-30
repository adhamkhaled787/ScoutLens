// Mock player data for ScoutLens
// Generic top-flight teams to avoid branded recreations

const TEAMS = [
  { id: 'NLN', name: 'North London', city: 'London', color: '#E63946' },
  { id: 'CTY', name: 'Manor City', city: 'Manchester', color: '#5BB8E5' },
  { id: 'RVR', name: 'Riverside', city: 'Liverpool', color: '#C8102E' },
  { id: 'KGS', name: 'Kingsbridge', city: 'London', color: '#1F4E9D' },
  { id: 'HRB', name: 'Harborough', city: 'Brighton', color: '#005DAA' },
  { id: 'WPK', name: 'West Park', city: 'London', color: '#7C2D3A' },
  { id: 'OLD', name: 'Old Trafford', city: 'Manchester', color: '#DA291C' },
  { id: 'TYN', name: 'Tyneside', city: 'Newcastle', color: '#1A1A1A' },
  { id: 'COT', name: 'Cottage FC', city: 'London', color: '#000000' },
  { id: 'ASH', name: 'Ashfield', city: 'Nottingham', color: '#DA1A32' },
  { id: 'CLF', name: 'Cliffside', city: 'Bournemouth', color: '#D71920' },
  { id: 'STN', name: 'Steeltown', city: 'Sheffield', color: '#EE2737' },
];

const POSITIONS = ['GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'W', 'ST'];

const STYLE_CLUSTERS = [
  { id: 'goal-threat',     label: 'Goal Threat',         color: '#FF4D6D', desc: 'Penalty-box finishers, high xG' },
  { id: 'creative-attack', label: 'Creative Attacker',   color: '#FF8FA3', desc: 'Chance creators, deep-lying play' },
  { id: 'def-mid',         label: 'Defensive Midfielder',color: '#5DA9E9', desc: 'Ball-winners, screening line' },
  { id: 'def-defender',    label: 'Defensive Defender',  color: '#7DCFA0', desc: 'Aerially dominant, last line' },
  { id: 'rotation',        label: 'Rotation Player',     color: '#8B95A8', desc: 'Squad depth, low minutes' },
];

// Pseudo-random generator with seed for reproducibility
function mulberry32(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);

const FIRST_NAMES = ['Mateo','Luca','Ezra','Kai','Niko','Theo','Aron','Felix','Jude','Bruno','Idris','Mason','Rafa','Ari','Yann','Liam','Otis','Sami','Noah','Kofi','Tariq','Eli','Joel','Caspar','Dries','Joao','Pavel','Imran','Hugo','Tomas','Reuben','Jens','Khalid','Cole','Dany','Riku','Andre','Sven','Vasko','Cem','Bilal','Gus','Levi','Mads','Otto','Niall','Rory','Tom','Marc','Aleks','Pep','Andres','Karim','Soren','Dimi','Fede','Bori','Anders','Henri','Diego','Erik','Yacine','Kenji','Adam','Marko','Jonas','Lars','Pavo','Riad','Sami','Tariq','Vince','Wes','Yuri','Zach'];
const LAST_NAMES  = ['Vance','Halloran','Okafor','Brennan','Volkov','Acheampong','Lindqvist','Petrov','Marchetti','Diallo','Ngata','Eriksen','Hadid','Kovac','Sanderson','Brilho','Akpan','Dembele','Ozil','Larsen','Nystrom','Fournier','Costa','Almeida','Sokol','Reza','Holm','Bauer','Iglesias','Bondarenko','Mensah','Vidic','Yilmaz','Thorsen','Blackwell','Carrick','Webb','Ode','Fink','Vasquez','Rajic','Kemal','Pirlo','Asante','Drobny','Janssen','Nilsen','Ivanov','Castel','Bordin','Khoury','Vasiljevic','Rui','Sato','Yamamoto','Nguyen','Park','Mensik','Doherty','Kader','Holst','Berger','Rashid','Beltran','Hicks','Cole','Quinn','Reid','Strom','Tate','Vega','Walsh','Yusuf','Zander'];

function generatePlayer(i) {
  const team = TEAMS[Math.floor(rand() * TEAMS.length)];
  const pos = POSITIONS[Math.floor(rand() * POSITIONS.length)];
  const cluster = STYLE_CLUSTERS[Math.floor(rand() * STYLE_CLUSTERS.length)];

  // Scatter coordinates (UMAP-style 2D embedding) - bias by cluster
  let x, y;
  switch (cluster.id) {
    case 'goal-threat':     x = 0.05 + rand()*0.6;  y = 0.3 + rand()*0.65; break;
    case 'creative-attack': x = -0.5 + rand()*0.55; y = 0.1 + rand()*0.55; break;
    case 'def-mid':         x = 0.3 + rand()*0.7;   y = -0.2 + rand()*0.45; break;
    case 'def-defender':    x = -0.1 + rand()*0.5;  y = -0.25 + rand()*0.35; break;
    default:                x = -0.55 + rand()*0.5; y = -0.35 + rand()*0.35;
  }

  const age = 17 + Math.floor(rand() * 18);
  const minutes = Math.floor(180 + rand() * 2900);

  // Generate stats based on cluster
  const baseRoll = () => 0.2 + rand() * 0.75;
  const stat = (m, spread = 0.15) => Math.max(0.05, Math.min(0.99, m + (rand() - 0.5) * spread));

  let goals, assists, xG, xA, shots, keyPasses, tackles, interceptions, progPasses, progCarries, aerialsWon, ppda;
  switch (cluster.id) {
    case 'goal-threat':
      goals = stat(0.78); xG = stat(0.82); shots = stat(0.85); assists = stat(0.4); xA = stat(0.45);
      keyPasses = stat(0.45); progPasses = stat(0.3); progCarries = stat(0.55); tackles = stat(0.18); interceptions = stat(0.2); aerialsWon = stat(0.55); ppda = stat(0.4);
      break;
    case 'creative-attack':
      goals = stat(0.4); xG = stat(0.42); shots = stat(0.5); assists = stat(0.78); xA = stat(0.85);
      keyPasses = stat(0.88); progPasses = stat(0.7); progCarries = stat(0.72); tackles = stat(0.25); interceptions = stat(0.28); aerialsWon = stat(0.3); ppda = stat(0.5);
      break;
    case 'def-mid':
      goals = stat(0.18); xG = stat(0.2); shots = stat(0.22); assists = stat(0.32); xA = stat(0.35);
      keyPasses = stat(0.38); progPasses = stat(0.6); progCarries = stat(0.42); tackles = stat(0.78); interceptions = stat(0.75); aerialsWon = stat(0.55); ppda = stat(0.82);
      break;
    case 'def-defender':
      goals = stat(0.12); xG = stat(0.15); shots = stat(0.18); assists = stat(0.18); xA = stat(0.2);
      keyPasses = stat(0.22); progPasses = stat(0.45); progCarries = stat(0.3); tackles = stat(0.7); interceptions = stat(0.78); aerialsWon = stat(0.85); ppda = stat(0.55);
      break;
    default:
      goals = stat(0.3); xG = stat(0.3); shots = stat(0.32); assists = stat(0.3); xA = stat(0.3);
      keyPasses = stat(0.32); progPasses = stat(0.35); progCarries = stat(0.32); tackles = stat(0.35); interceptions = stat(0.35); aerialsWon = stat(0.4); ppda = stat(0.45);
  }

  const fn = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
  const ln = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];

  return {
    id: `P${String(i).padStart(3, '0')}`,
    name: `${fn} ${ln}`,
    initials: (fn[0] + ln[0]).toUpperCase(),
    team: team.id,
    teamName: team.name,
    teamColor: team.color,
    position: pos,
    cluster: cluster.id,
    clusterLabel: cluster.label,
    clusterColor: cluster.color,
    x, y,
    age,
    minutes,
    matches: Math.floor(minutes / (60 + rand() * 30)),
    height: 168 + Math.floor(rand() * 30),
    foot: rand() > 0.78 ? 'L' : (rand() > 0.94 ? 'B' : 'R'),
    market: Math.round((5 + rand() * 95) * (cluster.id === 'goal-threat' ? 1.4 : cluster.id === 'creative-attack' ? 1.2 : 1)) ,
    stats: {
      // Per 90 / percentile values (0-1)
      goals, assists, xG, xA, shots, keyPasses, tackles, interceptions, progPasses, progCarries, aerialsWon, ppda,
    },
    // Form: last 8 match ratings
    form: Array.from({length: 8}, () => 5 + Math.round(rand() * 50) / 10),
  };
}

const PLAYERS = Array.from({length: 280}, (_, i) => generatePlayer(i));

// Pin a few "named" stars that always exist for showcase
PLAYERS[0] = { ...PLAYERS[0], name: 'Mateo Vance',     initials: 'MV', cluster: 'goal-threat',     clusterLabel: 'Goal Threat',         clusterColor: '#FF4D6D', x: 0.42, y: 0.78, age: 24, minutes: 2740, market: 88 };
PLAYERS[1] = { ...PLAYERS[1], name: 'Idris Diallo',     initials: 'ID', cluster: 'creative-attack', clusterLabel: 'Creative Attacker',   clusterColor: '#FF8FA3', x: -0.32, y: 0.51, age: 22, minutes: 2580, market: 72 };
PLAYERS[2] = { ...PLAYERS[2], name: 'Jens Lindqvist',   initials: 'JL', cluster: 'def-mid',         clusterLabel: 'Defensive Midfielder',clusterColor: '#5DA9E9', x: 0.78, y: 0.12, age: 27, minutes: 2920, market: 64 };
PLAYERS[3] = { ...PLAYERS[3], name: 'Bruno Marchetti',  initials: 'BM', cluster: 'def-defender',    clusterLabel: 'Defensive Defender',  clusterColor: '#7DCFA0', x: 0.15, y: -0.08, age: 29, minutes: 2810, market: 45 };

window.SCOUT_DATA = { TEAMS, POSITIONS, STYLE_CLUSTERS, PLAYERS };
