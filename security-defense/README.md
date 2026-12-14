# Defensive Security Evidence Agent

**Status:** local portfolio prototype. It accepts sanitized, structured security evidence and produces a reproducible review plan. It does not scan systems, exploit vulnerabilities, access credentials, execute commands, change files, isolate hosts or contact external services.

## Why it exists

The portfolio contains projects involving retrieval, agents, data ingestion, APIs, containers and public-facing pages. Their security concerns overlap, but each requires project-specific evidence. This library demonstrates a disciplined way to organize those signals into auditable priorities and remediation work without pretending that one generic scanner can certify every application.

## Current capabilities

- Rank findings by a transparent ordinal screening index while keeping evidence confidence separate.
- Find a minimum-cost set of modeled trust edges whose hardening would break every path from a supplied entry point to a critical asset.
- Select authorized defensive controls under a finite budget by maximizing their worst-case modeled benefit across named threat scenarios.
- Return remediation and incident-response suggestions with explicit human ownership and verification steps.
- Produce a JSON demonstration from synthetic evidence.

The “agent” is currently a deterministic orchestration layer over these functions. No LLM is required. Model-assisted summarization could be added later for sanitized findings, but model output must not authorize scope or execute remediation.

## Run locally

Requires Node.js 20 or newer. No third-party package is required.

```powershell
node security-defense/demo.mjs
node --test security-defense/test/core.test.mjs security-defense/test/site.test.mjs
```

The demonstration reads only a checked-in synthetic fixture and prints a review plan. It never writes a report file or performs containment.

## Mathematical core

### Evidence-aware ordinal triage

For each normalized finding (f), the current screening index is

\[
P(f)=I_f E_f X_f,\qquad I_f,E_f,X_f\in\{1,2,3,4,5\}.
\]

Here (I) is impact, (E) is environment exposure and (X) is exploitability, each assigned by a reviewer. (P\in[1,125]) is only a sorting aid. It is not a probability, expected loss, CVSS score or calibrated forecast. Evidence status remains a separate field so an unverified, potentially severe issue can be queued for validation rather than numerically discounted into obscurity.

### Minimum hardening cut

Represent trust transitions as a directed graph (G=(V,E)), with a positive integer (c_e) representing the estimated effort to harden edge (e). For entry nodes (s) and critical assets (t), the library computes

\[
\min_{C\subseteq E}\sum_{e\in C}c_e
\quad\text{subject to every }s\leadsto t\text{ path intersecting }C.
\]

This is the minimum-cut / maximum-flow duality applied to a simplified trust graph. Its result is a candidate hardening set, not proof that the real system has no other path. The graph and costs need owner review and validation against actual deployment configuration.

### Robust control selection under constraints

Given candidate control (j), cost (c_j), scenario (s), and modeled mitigation (a_{js}), the exact small-instance planner solves

\[
\max_{x\in\{0,1\}^{n}}\min_{s\in S}\sum_{j=1}^{n}a_{js}x_j
\quad\text{subject to}\quad\sum_j c_jx_j\le B,\quad x_j\le u_j.
\]

(u_j=1) means a human owner has marked the control as authorized for planning. Unapproved controls are excluded. This prototype brute-forces at most 18 controls and 12 scenarios; it intentionally fails closed above those limits rather than implying scalable optimization. Cost and coverage are planning units, not measured risk reductions.

The broader safety envelope is: no unauthorized target, no sensitive-data ingestion, no agent-executed remediation, and no active security test. In logic form, (x_j\le u_j) for all proposed actions and `networkRequests = commandsExecuted = changesApplied = 0` for this prototype.

## Expert-reviewed basis and original proposals

### Grounded in published guidance

- NIST CSF 2.0 organizes cybersecurity outcomes into Govern, Identify, Protect, Detect, Respond and Recover. [NIST CSF 2.0](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20)
- NIST SP 800-61 Rev. 3 integrates incident response into cybersecurity risk management. [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- NIST SSDF describes secure-development practices that can be integrated into an SDLC. [NIST SP 800-218](https://csrc.nist.gov/pubs/sp/800/218/final)
- MITRE ATT&CK is a knowledge base of adversary behaviors observed in real environments; it is useful for organizing coverage, not as a claim that a system is secure because a matrix is filled in. [MITRE ATT&CK](https://attack.mitre.org/resources/)
- CISA KEV identifies vulnerabilities known to be exploited in the wild; FIRST EPSS estimates a 30-day exploitation probability from its model. They are distinct signals and neither replaces local exposure analysis. [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), [FIRST EPSS](https://www.first.org/epss/faq)
- NIST published FIPS 203, 204 and 205 for post-quantum key establishment and signatures. NIST IR 8547 (final, October 2026) describes the transition away from quantum-vulnerable cryptography. [NIST PQC standards](https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization), [NIST IR 8547 listing](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography/publications)
- FIPS 140-3 includes physical and non-invasive security areas; NIST defines side channels that can include timing, power, electromagnetic or acoustic emissions. Such evaluation requires suitable laboratory expertise and is outside this code. [FIPS 140-3](https://csrc.nist.gov/pubs/fips/140-3/final), [NIST side-channel glossary](https://csrc.nist.gov/glossary/term/side_channel_attack)

### Not yet expert-reviewed

The ordinal triage formula, trust-edge hardening costs, threat-scenario coverage units, portfolio mapping and remediation wording in this prototype are engineering proposals. They have not been independently validated by a penetration tester, cryptographer, incident-response team, legal adviser or standards assessor. The automated tests verify implementation behavior on small synthetic cases, not the suitability of the model for a real enterprise.

The quantum mechanics is relevant to future cryptography risk, not to an assumption that quantum hardware can “fight hackers.” Shor's result shows how sufficiently capable quantum computers threaten widely used integer-factorization and discrete-logarithm public-key schemes; Grover's search offers a quadratic query speedup for unstructured search. The practical defensive action is cryptographic inventory, data-lifetime review and standards-based crypto agility—not custom quantum algorithms or home-grown cryptography. [Shor's paper](https://arxiv.org/abs/quant-ph/9508027), [Grover's paper](https://arxiv.org/abs/quant-ph/9605043)

## Mapping to the portfolio

| Project | Security relationship | Proposed reusable check |
|---|---|---|
| Autonomous Scientific Agent | Retrieved documents and research tools create untrusted-input and tool-boundary concerns. | Verify source provenance, tool allowlists, and that prompt text cannot grant authority. |
| Job Intelligence Platform | External job content and personal application records have distinct trust and privacy boundaries. | Test source isolation, data minimization, access checks and import failure behavior using synthetic pages. |
| Polars Expert Agent | CSV input, data types, resource use and containerization are the relevant boundaries. | Exercise malformed/oversized synthetic CSV cases and validate container/API limits in local CI. |
| Engineering portfolio | Atlas pages communicate what has been built and which security claims are evidenced. | Link every security claim to a source, test, or clearly labeled proposed control. |

These are recommended check areas inferred from the public portfolio descriptions, not findings about vulnerabilities in the applications. Each owning project must confirm its actual code and deployment.

## Safe extension points

Potential future adapters can accept sanitized SARIF findings, dependency manifests, SBOM metadata or locally exported audit events. Adapters should validate schemas, reject secrets and personal data, preserve source references, and remain read-only. Add live feeds only after a separate review of credentials, data egress, license terms, service limits and ownership. Containment integrations require an explicit policy, a named operator and a human confirmation gate.

See the [defensive coverage roadmap](SECURITY-ROADMAP.md) for a broad control catalogue, project-specific use cases, stage gates and future threat rehearsals. The [research register](RESEARCH.md) separates published foundations from the prototype's unreviewed mathematical assumptions.

## Known limitations

- No scanners, endpoint telemetry, threat-intelligence APIs, repository crawlers or cloud integrations.
- No live exploit tests, secret scanning, credential use, patch application or automatic containment.
- Inputs are synthetic or sanitized structured evidence; the prototype cannot establish completeness or truth of that evidence.
- Mathematical outputs are small-model decision aids. No production benchmark or effectiveness claim has been measured.
- No formal verification, independent expert assessment or regulatory certification has been performed.
