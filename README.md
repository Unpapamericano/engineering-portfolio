# Engineering Portfolio

**[Customer Retention Intelligence](https://unpapamericano.github.io/retail-retention-lab/)** examines 1,067,371 original transaction lines with DuckDB and Python. Of 5,249 eligible buyers, 46.90% repeated within 90 days. In cohorts followed through day 180, 29.62% of day-90 non-repeaters returned later. Start with the [cohort overview](retail/), inspect the [source and reproduction steps](https://github.com/Unpapamericano/retail-retention-lab), or review the [methodology and model limitations](https://github.com/Unpapamericano/retail-retention-lab/blob/main/docs/methodology.md).

[View the live portfolio](https://unpapamericano.github.io/engineering-portfolio/)

![Job Intelligence dashboard showing synthetic demonstration data](assets/job-intelligence/01-dashboard.png)

## Explore the case studies

- **Job Intelligence Platform.** Follow the dashboard, opportunity import, candidate profile, and application tracker through the screenshot gallery.
- **Polars Expert Agent.** Inspect the country totals from a six-row synthetic sales dataset.
- **Autonomous Scientific Research Agent.** Explore the [public research repository](https://github.com/Unpapamericano/autonomous-scientific-agent).

## Local preview

From the repository root, start a loopback-only static server with `python tools/preview.py --port 8000`, then open `http://127.0.0.1:8000/`. The preview serves JavaScript modules with the right MIME type on Windows too. The HTML, stylesheet, scripts and screenshots are static files; no backend, account or external font service is needed. See the [design notes](DESIGN.md) and [license](LICENSE).

## Project atlas

[Explore the interactive project atlas](https://unpapamericano.github.io/engineering-portfolio/projects/). The brain diagram and searchable directory lead to individual project pages. Each connection describes a shared technique or use case. The [guided routes](projects/index.html#guided-trails) highlight adjacent projects in sequence and keep the active stop in the URL. The ordered stops remain browsable without JavaScript. Public examples of private projects link to the published case studies.

The editorial records live in `atlas/projects.tsv`, `atlas/connections.tsv` and `atlas/trails.tsv`. The generator validates each route against the existing connections. To add a project, supply its record, a diagram position in its group and an explained connection. Run `python atlas/build.py` from the repository root and commit the regenerated HTML under `projects/`. The site runs as static files on GitHub Pages. The [one-qubit playground](projects/index.html#quantum-lab) compares an analytical probability with reproducible samples in the browser. It does not submit jobs to a QPU or send data to a cloud API. Export the exact shot sequence from each simulation and use the [Power BI replay guide](projects/qubit-power-bi.html) to animate cumulative results locally. Run `npm ci --prefix power-bi-qubit --ignore-scripts` and `npm test --prefix power-bi-qubit` to validate the Vega specification with sample and rejected inputs.

## Interactive project discovery

The landing page includes question-led navigation, topic filters for the featured work, and a search form for the full atlas. Search and area filters are represented in the atlas URL, so results can be shared directly. The interface uses local JavaScript and CSS only; it does not load analytics or third-party scripts.

## Verify the portfolio locally

From the repository root, run `bun tools/verify.mjs` with Go on PATH. Tested with Bun 1.4.5 and Go 1.27.5. The first run may compile the Go standard library. The static website runs independently of both tools.

The command runs the service planner, prompt safety and defensive security suites, tests the sitemap validator, then checks every HTML file directly in the repository root, `projects/`, and `prompt-safety/` against sitemap.xml. It stops on failure. The check compares exact filenames even on Windows, rejects duplicate destinations and checks the published URL prefix. It makes no HTTP requests.

To run just the JavaScript checks with Node, use `node --test projects/services.test.mjs projects/atlas-trails.test.mjs prompt-safety/test.mjs security-defense/test/core.test.mjs security-defense/test/site.test.mjs`. To inspect the sitemap separately, use `go run tools/sitemap.go`.

## Publishing and discovery

Run `python atlas/build.py` after editing the atlas. This also runs `python tools/publish.py`, which rebuilds the HTML tables from the cohort CSV and the explorer’s embedded World Bank snapshot. Edit each page’s title and description outside the generated discovery block. The publisher uses them to generate canonical URLs, Open Graph tags, linked data and the sitemap.

Run `python tools/publish.py --check` to check the published files without changing them. The check uses the Python 3.10+ standard library. Run `bun tools/verify.mjs` for the site tests, including the independent Go sitemap check. See [retail analysis](retail/) for the SQL tests and data attribution.
