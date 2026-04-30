import pandas as pd
import plotly.graph_objects as go
import plotly.express as px
from dash import Dash, dcc, html, Input, Output
import os

# Load final dataset
base_path = os.path.dirname(os.path.abspath(__file__))
data_path = os.path.join(base_path, "..", "data", "processed", "players_final.csv")
df = pd.read_csv('/Users/adham/Desktop/adham/ScoutLens/scoutlens/notebooks/data/processed/players_final.csv')

# Feature columns for radar chart
feature_cols = [
    'Playing Time_90s',
    'Per 90 Minutes_Gls', 'Per 90 Minutes_Ast',
    'Standard_Sh/90', 'Performance_CrdY',
    'Performance_Fls', 'Performance_Fld',
    'Performance_Int', 'Performance_Crs',
    'Performance_Off'
]

# Clean labels for radar chart
radar_labels = [
    '90s Played', 'Goals/90', 'Assists/90',
    'Shots/90', 'Yellow Cards',
    'Fouls', 'Fouls Drawn',
    'Interceptions', 'Crosses', 'Offsides'
]

# Color map for styles
style_colors = {
    'Goal Threat':          '#F4845F',
    'Creative Attacker':    '#F7B2BD',
    'Defensive Midfielder': '#8ECAE6',
    'Defensive Defender':   '#95D5B2',
    'Rotation Player':      '#ADB5BD'
}

print("Data loaded ✓")
print(f"Players: {len(df)}")

app = Dash(__name__)

app.layout = html.Div([

    # Header
    html.Div([
        html.H1("ScoutLens", style={'margin': '0', 'color': '#1a1a2e'}),
        html.P("Premier League Player Performance Dashboard",
               style={'margin': '0', 'color': '#666'})
    ], style={
        'padding': '20px 30px',
        'borderBottom': '2px solid #eee',
        'backgroundColor': '#ffffff'
    }),

    # Filters row
    html.Div([
        html.Div([
            html.Label("Team", style={'fontWeight': 'bold', 'fontSize': '12px'}),
            dcc.Dropdown(
                id='filter-team',
                options=[{'label': 'All Teams', 'value': 'ALL'}] +
                        [{'label': t, 'value': t} for t in sorted(df['team'].unique())],
                value='ALL',
                clearable=False
            )
        ], style={'width': '30%'}),

        html.Div([
            html.Label("Position", style={'fontWeight': 'bold', 'fontSize': '12px'}),
            dcc.Dropdown(
                id='filter-pos',
                options=[{'label': 'All Positions', 'value': 'ALL'}] +
                        [{'label': p, 'value': p} for p in ['DF', 'MF', 'FW', 'Other']],
                value='ALL',
                clearable=False
            )
        ], style={'width': '20%'}),

        html.Div([
            html.Label("Playing Style", style={'fontWeight': 'bold', 'fontSize': '12px'}),
            dcc.Dropdown(
                id='filter-style',
                options=[{'label': 'All Styles', 'value': 'ALL'}] +
                        [{'label': s, 'value': s} for s in sorted(df['style'].unique())],
                value='ALL',
                clearable=False
            )
        ], style={'width': '25%'}),

    ], style={
        'display': 'flex',
        'gap': '20px',
        'padding': '20px 30px',
        'backgroundColor': '#f8f9fa',
        'alignItems': 'flex-end'
    }),

    # Main content — scatter + radar side by side
    html.Div([

        # Left: PCA scatter
        html.Div([
            html.H3("Player Clusters", style={'marginBottom': '5px'}),
            html.P("Click any player to see their profile →",
                   style={'color': '#888', 'fontSize': '12px', 'marginTop': '0'}),
            dcc.Graph(id='scatter-plot', style={'height': '500px'})
        ], style={'width': '55%'}),

        # Right: Radar chart
        html.Div([
            html.H3("Player Profile", style={'marginBottom': '5px'}),
            html.P("Select a player from the scatter plot",
                   style={'color': '#888', 'fontSize': '12px', 'marginTop': '0'}),
            dcc.Graph(id='radar-chart', style={'height': '500px'})
        ], style={'width': '40%'}),

    ], style={
        'display': 'flex',
        'gap': '30px',
        'padding': '20px 30px'
    }),

    # Bottom: stats table
    html.Div([
        html.H3("Player Stats", style={'marginBottom': '10px'}),
        html.Div(id='stats-table')
    ], style={'padding': '0 30px 30px'})

], style={'fontFamily': 'Arial, sans-serif', 'backgroundColor': '#f0f2f5', 'minHeight': '100vh'})

@app.callback(
    Output('scatter-plot', 'figure'),
    Input('filter-team', 'value'),
    Input('filter-pos', 'value'),
    Input('filter-style', 'value')
)
def update_scatter(team, pos, style):
    filtered = df.copy()
    if team != 'ALL':
        filtered = filtered[filtered['team'] == team]
    if pos != 'ALL':
        filtered = filtered[filtered['pos_simple'] == pos]
    if style != 'ALL':
        filtered = filtered[filtered['style'] == style]

    fig = px.scatter(
        filtered,
        x='pca_x', y='pca_y',
        color='style',
        hover_data=['player', 'team', 'pos', 'style'],
        color_discrete_map=style_colors,
        custom_data=['player']
    )
    fig.update_traces(marker=dict(size=8, opacity=0.85))
    fig.update_layout(
        plot_bgcolor='white',
        paper_bgcolor='white',
        legend_title='Playing Style',
        xaxis_title='', yaxis_title='',
        margin=dict(l=20, r=20, t=20, b=20)
    )
    return fig


@app.callback(
    Output('radar-chart', 'figure'),
    Output('stats-table', 'children'),
    Input('scatter-plot', 'clickData')
)
def update_player_profile(clickData):
    # Default: show Bukayo Saka on load
    player_name = 'Bukayo Saka'
    if clickData:
        player_name = clickData['points'][0]['customdata'][0]

    row = df[df['player'] == player_name]
    if row.empty:
        return go.Figure(), html.P("Player not found")

    row = row.iloc[0]

    # Radar chart
    values = [row[col] for col in feature_cols]
    values_norm = [(v - df[col].min()) / (df[col].max() - df[col].min() + 1e-9)
                   for v, col in zip(values, feature_cols)]
    values_norm += values_norm[:1]
    labels = radar_labels + radar_labels[:1]

    color = style_colors.get(row['style'], '#888')

    radar = go.Figure(go.Scatterpolar(
        r=values_norm,
        theta=labels,
        fill='toself',
        fillcolor=color.replace(')', ', 0.3)').replace('rgb', 'rgba') if 'rgb' in color else color + '4D',
        line=dict(color=color, width=2),
        name=player_name
    ))
    radar.update_layout(
        polar=dict(radialaxis=dict(visible=True, range=[0, 1])),
        title=dict(text=f"{player_name} — {row['style']}", font=dict(size=14)),
        showlegend=False,
        margin=dict(l=40, r=40, t=60, b=40),
        paper_bgcolor='white'
    )

    # Stats table
    stats = {
        'Player': row['player'], 'Team': row['team'],
        'Position': row['pos'], 'Style': row['style'],
        'Goals/90': f"{row['Per 90 Minutes_Gls']:.2f}",
        'Assists/90': f"{row['Per 90 Minutes_Ast']:.2f}",
        'Shots/90': f"{row['Standard_Sh/90']:.2f}",
        'Interceptions': f"{row['Performance_Int']:.2f}",
        'Fouls': f"{row['Performance_Fls']:.2f}",
        'Crosses': f"{row['Performance_Crs']:.2f}"
    }

    table = html.Table([
        html.Thead(html.Tr([html.Th(k, style={
            'padding': '8px 16px', 'backgroundColor': '#1a1a2e',
            'color': 'white', 'fontSize': '12px'
        }) for k in stats.keys()])),
        html.Tbody(html.Tr([html.Td(v, style={
            'padding': '8px 16px', 'backgroundColor': 'white',
            'fontSize': '13px', 'borderBottom': '1px solid #eee'
        }) for v in stats.values()]))
    ], style={'width': '100%', 'borderCollapse': 'collapse',
              'borderRadius': '8px', 'overflow': 'hidden'})

    return radar, table


# Run
if __name__ == '__main__':

# With this:
    app.run(debug=False, use_reloader=False)