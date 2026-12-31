"""Generate crawlable HTML and a sitemap. Use --check for read-only CI."""
import csv
from html import escape, unescape
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://unpapamericano.github.io/engineering-portfolio/'
PERSON = {'@type': 'Person', '@id': BASE + '#person', 'name': 'Doncho Panayotov',
          'url': BASE, 'sameAs': ['https://github.com/Unpapamericano']}
SITE = {'@type': 'WebSite', '@id': BASE + '#website', 'name': 'Doncho Panayotov | Engineering Portfolio',
        'url': BASE, 'inLanguage': 'en', 'author': {'@id': PERSON['@id']}}


def report(text):
    with (ROOT / 'retail/cohorts.csv').open(encoding='utf-8') as file:
        data = list(csv.DictReader(file))
    counts = [(r['cohort'][:7], int(r['eligible']), int(r['repeat_buyers'])) for r in data]
    # The editorial summary and sensitivity analysis describe this specific snapshot.
    if (len(counts), counts[0], sum(n for _, n, _ in counts), sum(r for _, _, r in counts)) != (
            21, ('2009-12', 955, 586), 5249, 2462):
        raise ValueError('Review the snapshot and update the narrative before publishing')
    rows = []
    for month, buyers, repeats in counts:
        rate = f'{repeats / buyers:.1%}'
        rows.append(f'<tr><th scope="row">{escape(month)}</th><td>{buyers}</td><td>{repeats}</td>'
                    f'<td class="track"><span style="width:{rate}"></span></td><td>{rate}</td></tr>')
    body = '<tbody>\n' + '\n'.join(rows) + '\n</tbody>'
    return re.sub(r'<tbody>.*?</tbody>', body, text, flags=re.S)


def reference_table(text):
    records, _ = json.JSONDecoder().raw_decode(text.split('const rows=', 1)[1])
    if len(records) != 217:
        raise ValueError('Check the explorer coverage before publishing')
    rows = []
    for record in sorted(records, key=lambda row: row[2]):
        cells = []
        for value, divisor in zip(record[6:9], (1, 1e9, 1)):
            label = '—' if value is None else f'{value / divisor:,.2f}'
            cells.append(f'<td>{label}</td>')
        rows.append(f'<tr><th scope="row">{escape(record[2])}</th>{"".join(cells)}</tr>')
    table = '<tbody id="snapshot">\n' + '\n'.join(rows) + '\n</tbody>'
    return re.sub(r'<tbody id="snapshot">.*?</tbody>', table, text, flags=re.S)


def enrich(path, text, url):
    head, body = text.split('</head>', 1)
    title = unescape(re.search(r'<title>(.*?)</title>', head).group(1))
    description = unescape(re.search(r'<meta name="description" content="([^"]+)">', head).group(1))
    if len(re.findall(r'<h1\b', body)) != 1:
        raise ValueError(f'Expected one H1 in {path}')
    head = re.sub(r'\n?<!-- discovery -->.*?<!-- /discovery -->', '', head, flags=re.S)
    language = re.search(r'<html\b[^>]*\blang="([A-Za-z-]+)"', head)
    graph = [PERSON, SITE]
    page = {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': title,
            'description': description, 'inLanguage': language.group(1) if language else 'en',
            'author': {'@id': PERSON['@id']},
            'isPartOf': {'@id': SITE['@id']}}
    graph.append(page)
    if path == 'index.html':
        page.update({'@type': 'ProfilePage', 'mainEntity': {'@id': PERSON['@id']}})
    elif path == 'projects/index.html':
        page['@type'] = 'CollectionPage'
    elif path == 'retail/index.html':
        page['mainEntity'] = {'@id': url + '#cohorts'}
        graph.append({'@type': 'Dataset', '@id': url + '#cohorts', 'url': url,
                      'name': '90-day repeat purchases by first observed month',
                      'description': description, 'creator': {'@id': PERSON['@id']},
                      'license': 'https://creativecommons.org/licenses/by/4.0/',
                      'isBasedOn': 'https://doi.org/10.24432/C5CG6D',
                      'variableMeasured': ['Eligible buyers', 'Repeat buyers'],
                      'distribution': {'@type': 'DataDownload', 'encodingFormat': 'text/csv',
                                       'contentUrl': url + 'cohorts.csv'}})
    article = path in ('projects/inference-fieldnotes.html', 'projects/model-strategy.html')
    if article:
        graph.append({'@type': 'Article', 'headline': title.split(' | ')[0],
                      'author': {'@id': PERSON['@id']}, 'mainEntityOfPage': {'@id': page['@id']},
                      'description': description, 'inLanguage': 'en'})
        if path.endswith('model-strategy.html'):
            graph[-1]['dateModified'] = '2026-12-15'
    if path != 'index.html':
        trail = [('Portfolio', BASE)]
        if path.startswith('projects/') and path != 'projects/index.html':
            trail.append(('Project atlas', BASE + 'projects/'))
        trail.append((title.split(' | ')[0], url))
        page['breadcrumb'] = {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i, 'name': name, 'item': link}
            for i, (name, link) in enumerate(trail, 1)]}
    tags = ['<!-- discovery -->', f'<link rel="canonical" href="{url}">']
    for key, value in [('type', 'article' if article else 'website'), ('url', url),
                       ('title', title), ('description', description), ('site_name', SITE['name'])]:
        tags.append(f'<meta property="og:{key}" content="{escape(value)}">')
    card = 'summary_large_image' if 'og:image' in head else 'summary'
    tags.append(f'<meta name="twitter:card" content="{card}">')
    schema = json.dumps({'@context': 'https://schema.org', '@graph': graph},
                        ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    tags.extend([f'<script type="application/ld+json">{schema}</script>', '<!-- /discovery -->'])
    return head.rstrip() + '\n' + '\n'.join(tags) + '</head>' + body, (title, description)


def main():
    outputs = {}
    locations = []
    titles, descriptions = set(), set()
    for file in sorted(ROOT.rglob('*.html')):
        path = file.relative_to(ROOT)
        if any(part.startswith('.') or part == 'node_modules' for part in path.parts):
            continue
        name = path.as_posix()
        url = BASE + name.removesuffix('index.html') if path.name == 'index.html' else BASE + name
        locations.append(url)
        text = file.read_text(encoding='utf-8')
        if name == 'retail/index.html':
            text = report(text)
        if name == "global-explorer.html":
            text = reference_table(text)
        outputs[file], (title, description) = enrich(name, text, url)
        if title in titles or description in descriptions:
            raise ValueError(f'Duplicate title or description in {name}')
        titles.add(title)
        descriptions.add(description)
    entries = ''.join(f'  <url><loc>{escape(url)}</loc></url>\n' for url in sorted(locations))
    outputs[ROOT / 'sitemap.xml'] = ('<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + '</urlset>\n')
    for file, result in outputs.items():
        if not file.exists() or file.read_text(encoding='utf-8') != result:
            if '--check' in sys.argv:
                raise SystemExit(f'Stale {file.name}. Run python tools/publish.py')
            file.write_text(result, encoding='utf-8')
    print(f'Checked {len(locations)} pages')


if __name__ == '__main__':
    main()
