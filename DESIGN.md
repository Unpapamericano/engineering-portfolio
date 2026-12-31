# Design rationale

## Direction

The landing page now uses an editorial project-discovery pattern: expressive type, a warm paper palette, a compact project network, question-led entry points and a small bento-style project grid. A visitor can filter featured work, search all projects by topic or area, follow connected projects in the atlas, and expand the security model when they want more detail.

This draws on visible 2026 design directions—editorial identity, interaction that explains a system, and motion used with restraint—but treats trend reports as inspiration, not evidence of improved recruitment outcomes. The page uses native HTML links, buttons, forms and disclosure controls. It avoids third-party scripts, remote fonts, autoplay, analytics and heavy 3D so the core experience stays quick and inspectable.

The palette keeps the portfolio's warm paper and burgundy accents while adding forest green and lime for contrast and a distinct visual language for the security work. Project visuals are CSS diagrams, not fabricated product screenshots. The real application screenshots remain linked from their case-study pages.

The favicon and masthead share an original DP monogram. Two connected nodes reference the project atlas and the links between research, data analysis and decision tools. The mark is drawn with vector paths so it does not depend on a font at tab sizes.

## Interaction and accessibility

- Search submits to the complete project atlas, which reflects query and category in the URL.
- Featured-project filters use native buttons, `aria-pressed` and a polite result count.
- Keyboard focus remains visible; the page has a skip link and semantic landmarks.
- Responsive layouts reflow for narrow screens; reduced-motion preferences disable smooth scrolling and transitions.
- The hero network is a set of labeled links, and its connecting SVG is decorative to assistive technology.
- The security section discloses which mathematical components are proposals rather than expert-validated controls.

## Evidence and limits

- Lindgaard et al. (2006), DOI 10.1080/01449290500330448: rapid visual impressions.
- Tuch et al. (2012), DOI 10.1016/j.ijhcs.2012.06.003: visual complexity and prototypicality.
- WCAG 2.2: https://www.w3.org/TR/WCAG22/ — text contrast, keyboard focus and responsive layout.
- Figma, “Top Web Design Trends for 2026”: https://www.figma.com/resource-library/web-design-trends/ — depth, interaction and motion as current industry directions.
- Sessions College, “Web Design Trends in 2026”: https://www.sessions.edu/notes-on-design/top-web-design-trends/ — purpose-driven motion and interactive elements.

Trend reports do not establish that a design pattern will improve this portfolio's conversion. No full accessibility certification, recruiter A/B test or user study is claimed.
