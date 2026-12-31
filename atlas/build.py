"""Build the static project atlas from tab-separated editorial records."""
import csv
import re
import runpy
from collections import defaultdict
from html import escape as h
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "projects"
OUT.mkdir(exist_ok=True)
GROUPS = {"Research": "#843f73", "Analytics": "#a94c29", "Systems": "#21588a", "Interfaces": "#16675d"}
POSITIONS = {
    "Research": [(279,64),(211,81),(155,122),(303,128),(220,148),(119,186)],
    "Analytics": [(165,226),(262,204),(293,268),(206,291),(258,343),(166,321),(296,390),(131,277)],
    "Systems": [(356,66),(420,82),(482,124),(347,138),(416,153),(519,187),(471,221),(359,295)],
    "Interfaces": [(359,212),(405,255),(497,268),(344,299),(445,321),(382,356),(341,389),(403,401)],
}
def rows(name):
    with (ROOT / "atlas" / name).open(encoding="utf-8") as file:
        return list(csv.reader(file, delimiter="\t"))

items = {}
for group, key, title, status, source, purpose, value in rows("projects.tsv"):
    assert key not in items
    x, y = POSITIONS[group][sum(p["group"] == group for p in items.values())]
    items[key] = dict(group=group, title=title, status=status, source=source, purpose=purpose,
                      value=value, x=x, y=y, number=f"{len(items)+1:02}")
edges = rows("connections.tsv")
neighbors = defaultdict(list)
for a, b, reason in edges:
    assert a in items and b in items and a != b
    neighbors[a].append((b, reason))
    neighbors[b].append((a, reason))
assert set(neighbors) == set(items)

trails = {}
for slug, title, summary, keys in rows("trails.tsv"):
    path = keys.split(",")
    if (slug in trails or not re.fullmatch(r"[a-z][a-z0-9-]*", slug)
            or not title.strip() or not summary.strip() or len(set(path)) != len(path)
            or len(path) < 2 or any(key not in items for key in path)
            or any(b not in dict(neighbors[a]) for a, b in zip(path, path[1:]))):
        raise ValueError(f"Invalid atlas trail: {slug}")
    trails[slug] = (title, summary, path)

def link(key):
    if key == "retail-retention":
        return "../retail/"
    return key.lower() + ".html"

def page(filename, title, summary, body, js=False):
    script = '<script type="module" src="atlas.js"></script>' if js else ''
    (OUT / filename).write_text(f'''<!doctype html>
<html lang="en"><head><meta name="referrer" content="no-referrer"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h(title)} | Doncho Panayotov</title><meta name="description" content="{h(summary)}">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="atlas.css">{script}</head><body>
<a class="skip" href="#content">Skip to content</a><header><nav><a href="../index.html">DP / DATA SCIENCE</a><a href="index.html">Project atlas</a><a href="model-strategy.html">Model strategy</a><a href="../index.html#about">About</a></nav></header>
<main id="content">{body}</main><footer>Doncho Panayotov · Engineering portfolio · <a href="../privacy.html">Privacy and site information</a></footer></body></html>''', encoding="utf-8")

def source_url(key, p):
    if p["source"].startswith("site:"):
        return "../" + quote(p["source"][5:])
    if p["source"].startswith("#"):
        return "../index.html" + p["source"]
    return f"https://github.com/Unpapamericano/{key}/blob/HEAD/{quote(p['source'])}"

for key, p in items.items():
    if key == "retail-retention":
        continue  # The interactive report is its own detail page.
    group, title = p["group"], h(p["title"])
    evidence = source_url(key, p)
    local_source = p["source"].startswith("site:")
    source_label = 'View public case study' if p["source"].startswith("#") else ('Inspect local source' if local_source else "Inspect " + h(p["source"]))
    repo = '' if p["source"].startswith(("#", "site:")) else f'<a href="https://github.com/Unpapamericano/{key}">Repository ↗</a>'
    related = ''.join(f'<li><a href="{link(k)}">{h(items[k]["title"])}</a><p>{h(why)}</p></li>' for k, why in neighbors[key])
    page(link(key), p["title"], p["purpose"], f'''<a href="index.html#directory">← All projects</a>
<div class="detail" style="--tone:{GROUPS[group]}"><p class="kicker">{group} / {h(p["status"])}</p>
<h1>{title}</h1><p class="lead">{h(p["purpose"])}</p>
<section><h2>Practical use</h2><p>{h(p["value"])}</p><div class="actions"><a href="{evidence}">{source_label} ↗</a>{repo}</div></section>
<section><h2>Connected projects</h2><ul class="related">{related}</ul></section></div>''')

# Superior view. Mirrored outlines and cortical folds establish the anatomical silhouette.
outline = "M 311 45 C 289 20 254 26 236 39 C 195 36 162 62 151 82 C 113 88 90 121 91 149 C 64 169 62 210 77 236 C 64 269 86 301 104 311 C 107 342 133 361 157 365 C 172 394 201 408 231 403 C 258 434 298 430 309 409 C 322 379 309 348 316 311 C 321 278 311 242 317 209 C 321 179 310 150 315 122 C 319 91 322 65 311 45 Z"
folds = ["M 236 40 Q 211 54 220 70 T 191 106 Q 168 115 178 140","M 151 83 Q 155 108 129 116 T 109 155","M 91 150 Q 104 174 142 154 T 188 167 Q 203 186 230 175","M 77 234 Q 107 220 112 239 T 153 261 Q 176 252 182 276","M 107 311 Q 133 293 142 314 T 178 337","M 158 365 Q 183 352 199 375 T 236 381","M 308 87 Q 282 74 266 100 T 241 123","M 313 171 Q 289 155 278 174 T 250 189","M 315 239 Q 284 219 263 247 T 223 258","M 313 317 Q 284 301 268 322 T 235 326","M 308 385 Q 287 369 272 390"]
hemi = f'<path class="cortex" d="{outline}"/>' + ''.join(f'<path class="fold" d="{d}"/>' for d in folds)
lines = ''
for a,b,reason in edges:
    u,v = items[a],items[b]
    x,y,X,Y = u["x"],u["y"],v["x"],v["y"]
    lines += f'<path class="fiber" data-a="{a}" data-b="{b}" data-reason="{h(reason)}" d="M{x} {y} Q{(x+X)/2+12} {(y+Y)/2-15} {X} {Y}"/>'
nodes = ''
for k,p in items.items():
    nodes += f'''<a class="neuron" data-key="{k}" href="{link(k)}" aria-label="{h(p["title"])}" style="--tone:{GROUPS[p["group"]]}">
<title>{h(p["title"])}</title><g transform="translate({p["x"]} {p["y"]})"><circle r="19" fill="transparent"/>
<path class="dendrite" d="M-5 -3l-10 -6 -3 -5m4 6 -7 0 M4 -4l7 -8 6 -1m-6 2 0 -7 M6 2l9 5 5 -2m-6 2 4 5 M-3 5l-5 9 -5 3"/>
<circle class="soma" r="10"/><text y="3.3" text-anchor="middle">{p["number"]}</text></g></a>'''
diagram = f'<svg viewBox="50 12 540 430" aria-label="Brain diagram with one selectable neuron per project"><g>{hemi}</g><g transform="translate(640 0) scale(-1 1)">{hemi}</g>{lines}{nodes}</svg>'
directory = ''
for group,tone in GROUPS.items():
    cards = ''
    for key,p in items.items():
        if p["group"] != group:
            continue
        cards += f'''<li data-entry="{key}" data-group="{group}" data-status="{h(p["status"])}"><a href="{link(key)}"><span class="num">{p["number"]}</span> <strong>{h(p["title"])}</strong><span aria-hidden="true">↗</span></a><small>{h(p["status"])}</small><p>{h(p["purpose"])}</p></li>'''
    directory += f'<section class="family" style="--tone:{tone}"><h3>{group}</h3><ul>{cards}</ul></section>'
legend = ''.join(f'<span style="--tone:{tone}">{g}</span>' for g,tone in GROUPS.items())
first=next(iter(items))
p=items[first]
options = ''.join(f'<option value="{h(key)}">{h(item["title"])}</option>' for key, item in items.items())
initial_connections = ''.join(
    f'<li><a href="{link(key)}">{h(items[key]["title"])}</a><p>{h(reason)}</p></li>'
    for key, reason in neighbors[first]
)
trail_cards = ''
for slug, (title, summary, path) in trails.items():
    stops = ''.join(f'<li data-stop="{h(key)}"><a href="{link(key)}">{h(items[key]["title"])}</a></li>' for key in path)
    trail_cards += f'''<article class="trail-card" data-trail="{h(slug)}">
<h3>{h(title)}</h3><p>{h(summary)}</p>
<details><summary>See the {len(path)} stops</summary><ol>{stops}</ol></details>
<a class="trail-start" href="?trail={h(slug)}#atlas-map" hidden>Start route <span class="visually-hidden">{h(title)}</span> →</a></article>'''
page("index.html","Project atlas",f"Explore {len(items)} projects by Doncho Panayotov through a brain-shaped map, guided routes and a searchable directory.", f'''
<h1>Data and AI project atlas</h1>
<p class="lead">Each point represents one project. Select a point to see what the project does. Follow a line to discover which other project uses a similar method.</p>
<p><a href="#guided-trails">Follow a guided route ↓</a> · <a href="#directory">Browse the directory ↓</a></p>
<section id="guided-trails" aria-labelledby="trail-title"><p class="kicker">Project brain / Guided routes</p>
<h2 id="trail-title">Follow a connection</h2><p>Choose a question and follow it across projects. Each stop explains how it connects to the last.</p>
<div class="trail-grid">{trail_cards}</div></section>
<section id="atlas-map" aria-label="Interactive project map">
<div id="trail-nav" class="trail-nav" hidden><p class="kicker" id="trail-name"></p>
<p id="trail-step" role="status"></p><p id="trail-reason"></p>
<div class="trail-actions"><button type="button" id="trail-prev">← Previous stop</button><button type="button" id="trail-next">Next stop →</button><a id="trail-exit" href="#guided-trails">Leave route</a></div></div>
<div class="plate"><div class="drawing"><div class="legend">{legend}</div>{diagram}</div>
<aside><label id="picker-label" hidden>Choose a project<select id="project-picker">{options}</select></label><p class="kicker" id="tag">{p["group"]} / {p["status"]}</p><h2 id="selected" aria-live="polite">{p["title"]}</h2><p id="purpose">{p["purpose"]}</p><a id="open" class="button" href="{link(first)}">Explore project →</a></aside><section class="map-caption"><h3>Why these projects connect</h3><ul class="related" id="connections">{initial_connections}</ul></section></div></section>
<section id="quantum-lab" class="qubit-lab" aria-labelledby="qubit-title">
<p class="kicker">Project brain / Methods playground</p><h2 id="qubit-title">One-qubit playground</h2>
<p>Rotate a single qubit initially in <code>|0⟩</code> and compare the expected probability of measuring <code>1</code> with a sample. At 90°, outcomes <code>0</code> and <code>1</code> are equally likely; a finite sample need not split evenly.</p>
<form hidden><div class="trail-actions"><label>Rotation in degrees <input name="rotation" type="range" min="0" max="180" value="90"></label>
<label>Sample size <select name="shots"><option>32</option><option selected>256</option><option>1024</option></select></label>
<button type="submit">Run simulation</button></div><output id="qubit-theory" aria-live="polite"></output><p id="qubit-result" role="status"></p>
<label class="export-option"><input name="autoDownload" type="checkbox"> Download a Power BI CSV after each simulation</label>
<div id="qubit-exports" class="trail-actions" hidden><label>Simulation to export <select name="run"></select></label>
<button type="button" id="qubit-download">Download shot data</button></div>
<p class="export-note">The latest 20 runs stay in this tab until it is closed or refreshed. Each CSV contains the exact sample shown, in shot order.</p></form>
<p><a href="qubit-power-bi.html">Set up the interactive Power BI replay →</a></p>
<p><strong>Simulation only.</strong> Uses a fixed seed in your browser. No quantum hardware, cloud request, account or telemetry.</p></section>
<section class="security-overview" id="defensive-security"><p class="kicker">Shared capability / Security engineering</p><h2>Defensive security across the project network</h2>
<p>A document, a job posting and an uploaded CSV all bring outside data into a project. The security prototype helps a reviewer decide where to check permissions and which safeguards to examine first.</p>
<ul><li><a href="defensive-security-agent.html">Defensive Security Evidence Agent</a> — local library and deterministic review workflow.</li>
<li><a href="../security-defense/RESEARCH.md">Research and source register</a> — expert-reviewed standards separated from unreviewed model proposals.</li></ul>
<details><summary>Inspect the mathematics and evidence</summary><p><code>P = impact × exposure × exploitability</code> is an ordinal triage index, not a probability. A graph min-cut identifies the lowest modeled hardening-cost boundary separating an entry point from a critical asset. A robust max-min control planner selects authorized controls under a budget and scenario uncertainty.</p>
<p><strong>Evidence status:</strong> NIST, CISA, FIRST, MITRE and published quantum-computing results provide reviewed foundations. The project's scoring weights, graph costs and scenario-coverage units are new hypotheses, tested only on synthetic examples and not independently reviewed by security experts.</p></details></section>
<section id="directory"><h2>Project directory</h2><div id="controls" hidden><label>Find a project <input type="search" id="search" placeholder="Name, tool or use case"></label><label>Area <select id="area"><option>All areas</option>{''.join(f'<option>{g}</option>' for g in GROUPS)}</select></label><output id="count" aria-live="polite"></output></div>{directory}</section>''',True)

# Refresh shared metadata after regenerating project pages.
runpy.run_path(str(ROOT / "tools/publish.py"), run_name="__main__")
