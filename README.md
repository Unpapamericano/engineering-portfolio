# Engineering Portfolio

Explore two worked examples of applied data science: explainable job matching and country-level sales aggregation. The site also links to an experimental scientific research agent.

[View the live portfolio](https://unpapamericano.github.io/engineering-portfolio/)

![Job Intelligence dashboard showing synthetic demonstration data](assets/job-intelligence/01-dashboard.png)

## Explore the case studies

- **Job Intelligence Platform.** Follow the dashboard, opportunity import, candidate profile, and application tracker through the screenshot gallery.
- **Polars Expert Agent.** Inspect the country totals from a six-row synthetic sales dataset.
- **Autonomous Scientific Research Agent.** Explore the [public research repository](https://github.com/Unpapamericano/autonomous-scientific-agent).

## Local preview

Open index.html in a browser to preview the site locally. The HTML, stylesheet, and screenshots are served as static files. See the [design notes](DESIGN.md) and [license](LICENSE).

## Project atlas

[Explore the interactive project atlas](https://unpapamericano.github.io/engineering-portfolio/projects/). The brain diagram and searchable directory lead to individual project pages. Each connection describes a shared technique or use case. Public examples of private projects link to the published case studies.

The editorial records live in `atlas/projects.tsv` and `atlas/connections.tsv`. To add a project, supply its record, a diagram position in its group and an explained connection. Run `python atlas/build.py` from the repository root and commit the regenerated HTML under `projects/`. The site runs as static files on GitHub Pages.
