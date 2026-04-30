# ScoutLens ⚽

A Premier League player performance dashboard that scrapes live stats, clusters players by playing style using KMeans, and visualizes everything in an interactive dashboard with a sport broadcast aesthetic.

![Python](https://img.shields.io/badge/Python-3.9+-blue) ![Dash](https://img.shields.io/badge/Plotly-Dash-purple) ![sklearn](https://img.shields.io/badge/scikit--learn-KMeans-orange) ![License](https://img.shields.io/badge/license-MIT-green)

---

## What it does

ScoutLens pulls real player stats from FBref via the `soccerdata` library, cleans and scales the data, clusters players into 5 distinct playing styles using KMeans, and presents everything in an interactive dashboard where you can explore, compare, and shortlist Premier League players.

---

## Features

### Core views

**Scatter Plot**
- PCA 2D clustering of all 361 players, colored by playing style
- Click any dot to select a player and load their full profile
- Toggleable cluster visibility — click legend to dim or hide a style group
- Hover tooltip showing name, team, age, cluster, xG/90, xA/90

**Player Profile**
- Animated pizza/radar chart showing the selected player's 10-feature stat profile
- Form bars showing recent performance trend

**Stats Table**
- Sortable table of all players
- Two modes: **Standard** (Goals, Assists, Shots, Key Passes) and **Advanced** (xG/90, xA/90, Progressive Passes, Progressive Carries, Tackles+Interceptions, Aerials Won%)

**Compare Mode**
- Side-by-side comparison of up to 4 players
- Bar chart breakdown per stat
- Best performer highlighted automatically per category

**Shortlist**
- Save players to a persistent watchlist
- Recall and compare shortlisted players quickly

---

### Filters

| Filter | Options |
|---|---|
| Team | All 20 Premier League clubs |
| Position | DF / MF / FW |
| Playing Style | All 5 cluster styles |
| Age | Range slider |
| Minimum minutes | Threshold slider |
| Player search | Free-text name search |

---

### UX & Aesthetics

- Sport broadcast aesthetic — cream/black palette with electric lime accent
- Dark mode toggle
- Density control — compact / cozy / comfy
- Drag-to-reposition floating tweaks panel

---

## Playing styles identified

| Cluster | Style | Key traits |
|---|---|---|
| 0 | Defensive Defender | High interceptions, physical, low offensive involvement |
| 1 | Rotation Player | Limited minutes, style hard to define from sample size |
| 2 | Defensive Midfielder | Highest minutes, dominant in duels and interceptions |
| 3 | Goal Threat | High shots, goals, and offensive runs |
| 4 | Creative Attacker | Technical players, high assists and shot volume |

---

## Project structure

```
scoutlens/
├── data/
│   ├── raw/                   # Scraped CSVs from FBref
│   └── processed/             # Cleaned, scaled, and labeled data
├── notebooks/
│   ├── 01_scraping.ipynb      # FBref data pull via soccerdata
│   ├── 02_preprocessing.ipynb # Cleaning, scaling, splitting
│   ├── 03_eda.ipynb           # Correlation, distributions, radar charts
│   └── 04_clustering.ipynb    # KMeans, elbow method, PCA visualization
├── src/
│   └── dashboard.py           # Plotly Dash app
├── ScoutLens.html             # Standalone frontend (Claude Code build)
├── requirements.txt
└── README.md
```

---

## Pipeline

```
FBref (live data)
      │
      │  soccerdata + Selenium
      ▼
Raw stats: standard, shooting, misc
      │
      │  pandas: join, clean, scale
      ▼
10 features, 361 outfield players
      │
      │  KMeans (k=5)
      ▼
5 playing style clusters
      │
      │  PCA → 2D + Dashboard
      ▼
Interactive ScoutLens dashboard
```

---

## Tech stack

| Tool | Purpose |
|---|---|
| `soccerdata` | FBref scraping via Selenium |
| `pandas` | Data cleaning and transformation |
| `scikit-learn` | KMeans clustering, PCA, MinMaxScaler |
| `seaborn` | Correlation heatmap, distributions |
| `plotly` | Radar/pizza charts, scatter plots |
| `dash` | Interactive web dashboard |

---

## Setup

**1. Clone the repo**
```bash
git clone https://github.com/yourusername/scoutlens.git
cd scoutlens
```

**2. Create and activate a virtual environment**
```bash
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows
```

**3. Install dependencies**
```bash
pip install -r requirements.txt
```

> **Note:** `soccerdata` uses Selenium to scrape FBref. Chrome must be installed — ChromeDriver is downloaded automatically on first run.

---

## Usage

**Run the full pipeline (first time)**

Open and run each notebook in order:
```
notebooks/01_scraping.ipynb
notebooks/02_preprocessing.ipynb
notebooks/03_eda.ipynb
notebooks/04_clustering.ipynb
```

This generates all files in `data/processed/` including `players_final.csv`.

**Launch the dashboard**
```bash
python src/dashboard.py
```

Open your browser at `http://127.0.0.1:8050`

---

## Data source

Stats pulled from [FBref](https://fbref.com) via [soccerdata](https://github.com/probberechts/soccerdata). Current dataset covers the **2025/26 Premier League season**.

Stat types: `standard`, `shooting`, `misc`

Features used for clustering:
```
Playing Time (90s), Goals/90, Assists/90, Shots/90,
Yellow Cards, Fouls, Fouls Drawn, Interceptions,
Crosses, Offsides
```

---

## Key decisions

- **Goalkeepers excluded** — near-zero outfield stats would waste an entire cluster
- **Per 90 stats over raw totals** — corrects for playing time differences
- **k=5 chosen over k=3** — gives scouting-relevant granularity beyond just position groups
- **Fringe players separated** — players with fewer than 5 90s played are stored separately and not clustered

---

## License

MIT — free to use, modify, and distribute.

---

Built by [Adham](https://github.com/adhamkhaled787) — Computer Engineering student at Alexandria University.