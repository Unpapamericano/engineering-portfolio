# Defensive Security Coverage and Roadmap

**Purpose:** show how a small portfolio library can connect with mature security controls. This is a practical menu, not a claim that one project can implement every control or defeat every attacker.

## Defense across the lifecycle

| Layer | Established options | What the agent can contribute | Human or owner boundary |
|---|---|---|---|
| Governance and ownership | Asset owners, risk acceptance, security policies, incident roles, supplier review | Keep evidence, decisions, control owners and retest tasks in a consistent review packet | Owners decide authorization, risk acceptance, legal duties and disclosure |
| Asset and identity | Inventory, least privilege, MFA/passkeys, short-lived credentials, service identity, access reviews | Organize sanitized access-control findings and tests for role separation | No credentials are collected or changed by this prototype |
| Secure engineering | Threat modeling, code review, SAST, SCA, SBOM, signed artifacts, protected CI, secret scanning by the owning project | Normalize externally produced, sanitized findings; relate dependencies and trust transitions | Scanners and repository adapters are not connected; secret files are out of scope |
| Application and agent security | Input/output validation, authorization at tool boundaries, prompt-injection tests, retrieval provenance, rate limits, human approval | Recommend deterministic negative tests and identify modeled trust cuts | No prompts are sent to a live model and no tool grants are changed |
| Runtime and infrastructure | Hardened images, patch management, network segmentation, egress controls, EDR, centralized logging, secure configuration | Compare provided control evidence with expected acceptance criteria | No endpoint, cloud, container registry or network telemetry is ingested |
| Data protection and recovery | Data minimization, encryption, key lifecycle, tested backups, recovery exercises, retention controls | Prepare evidence lists, tabletop steps and retest criteria | The operator owns backup restoration and any notification decision |
| Detection and response | SIEM correlation, threat intelligence, incident playbooks, forensic preservation, coordinated disclosure | Draft a bounded playbook from an approved incident signal | Recommendations never isolate systems, revoke access or delete data automatically |
| Physical and cryptographic resilience | FIPS-validated modules where applicable, side-channel testing, key inventory, crypto agility, post-quantum migration planning | Identify crypto inventory gaps supplied as sanitized facts | Hardware lab testing and cryptographic design require qualified specialists |

## What “fight back” means here

The software should help defenders **detect, contain, recover, remediate and learn** inside systems they own or are authorized to administer. It should not retaliate, hack back, deploy malware, steal credentials, persist on other systems or disrupt infrastructure. Such actions create safety, legal and operational risks and are unnecessary for defensive value. Containment recommendations remain with the named incident owner.

## Portfolio-specific defensive use

| System | Threat boundary | Near-term defensive work | Future option after owner review |
|---|---|---|---|
| Autonomous Scientific Agent | Retrieved web content/papers, model context, browse or code tools | Keep documents untrusted; test citation provenance, tool allowlists, prompt injection and refusal/abstention behavior on synthetic fixtures | Sanitized local SARIF or evaluation-result adapter; no public-site scanning |
| Job Intelligence Platform | Imported job descriptions, user application data, background worker, local model connector | Test input limits, authorization, privacy boundaries, retry/idempotency and synthetic prompt injection | Local dependency/SBOM evidence ingestion after private-repository permissions are confirmed |
| Polars Expert Agent | CSV parser, schema inference, aggregation endpoints, container resources | Fuzz parser with bounded synthetic data, validate schema and size limits, smoke-test container isolation | Container/IaC findings from a dedicated staging build |
| Engineering portfolio | Public claims, links, generated atlas and static-site build | Link-check pages, test atlas source invariants and attach evidence to security statements | CI security gates, provenance and signed release artifacts |

This matrix is based on project descriptions and artifacts inspected in this workspace. It is not a vulnerability assessment of those repositories. A project owner should confirm each boundary before execution.

## Prioritization method

1. **Known active exploitation:** use current CISA KEV and vendor advisories as an urgent evidence signal, then verify the affected product, version and exposure locally.
2. **Forecast signal:** optionally consider the timestamped FIRST EPSS estimate as a 30-day model forecast; do not treat it as certainty or local exploitability.
3. **Technical severity:** retain the source CVSS vector and version; do not collapse it into the custom priority index.
4. **Reachability and asset value:** map the affected service to a real owner, entry point, trust boundary and business-critical data.
5. **Evidence confidence:** label confirmed, candidate and unknown separately. Verify a high-consequence candidate quickly; do not hide it just because evidence is incomplete.
6. **Remediation constraints:** select only approved actions; preserve tests, rollback plans and change owners.

The prototype implements only the simplified ordinal ranking, graph cut and robust control selection. It does not retrieve CVE, KEV, EPSS or ATT&CK data and does not issue operational priorities.

## Future threat scenarios to prepare for

These are planning cases, not predictions about when an attack will occur:

- **AI-assisted vulnerability discovery:** maintain fast patch triage, reproducible regression tests and an owner for out-of-band fixes. Never let generated reports deploy a fix without tests and change review.
- **Prompt injection through connected data:** treat retrieved text, tickets, CSV cells and tool output as untrusted. Keep tool authorization outside model-controlled text; prove denied actions have zero side effects.
- **Supply-chain compromise:** pin and review dependencies, provenance, maintainer changes, build permissions and artifact signatures; rehearse credential revocation and rebuild from a clean source.
- **Harvest-now/decrypt-later exposure:** classify data by confidentiality lifetime; inventory public-key use and certificates; prioritize migration based on data lifetime and system criticality using NIST transition guidance.
- **Cryptographic implementation leakage:** include timing/power/EM side-channel assessment for hardware or cryptographic modules where the threat model warrants it. This requires specialized testing, not an LLM prompt.
- **Agent and identity compromise:** use short-lived scoped grants, per-tool authorization, emergency pause, independent human approval and audit evidence; test revocation/recovery as well as normal operation.
- **Destructive or extortion events:** test offline/immutable backup restoration and service recovery in a separated environment, with reconciliation before restoring writes.

## Stage gates

### Stage 0 — Current local demonstration

Sanitized synthetic inputs, deterministic analysis, no network/command/write tools, unit tests, human-owned proposals. This stage is implemented as a small prototype and must not be described as production-ready.

### Stage 1 — Expert review

Have an application-security practitioner inspect the schema, trust graph semantics, thresholds, false-positive behavior and generated actions. Have a cryptographer review any crypto inventory and migration mapping. Record comments and changes. Until then, all custom mathematical model parameters remain unreviewed.

### Stage 2 — Read-only evidence adapters

Only after explicit project-owner approval: accept validated, sanitized SBOM/SARIF/audit exports from local CI. Pin schema versions, remove sensitive fields, keep provenance and verify that imports cannot execute code. Do not fetch external threat feeds automatically in the initial adapter.

### Stage 3 — Controlled remediation workflow

Create tickets or patch proposals only after a named owner approves a specific action. Require tests, diff review, rollback and audit trail. The agent may draft; a person authorizes and executes.

### Stage 4 — Active assessment or containment integrations

Separate project, authorization and deployment review required. Restrict exact scope, sandbox, operator, tool allowlist, time limits, kill switch, rate limits and data-retention terms. Run only on an owned staging target with written rules of engagement. No autonomous target expansion, exploit execution or retaliatory behavior.

## Evaluation criteria

Measure on a versioned synthetic dataset first:

- exact finding-order agreement with a human-reviewed expected order;
- percentage of high-impact candidates preserved for validation;
- false-positive and false-negative counts against labeled fixtures;
- graph-cut cost and whether the returned cut actually disconnects every source-target route in generated small graphs;
- optimizer feasibility, budget compliance and agreement with brute-force reference cases;
- policy-denied actions selected or executed (required: zero);
- recommendation acceptance and remediation regression outcomes, measured only after an authorized pilot.

Do not claim improvement from one synthetic fixture set. Compare baselines, report sample sizes and uncertainty, and retain expert disagreement rather than silently tuning it away.

## Authorities and current technical references

- NIST CSF 2.0: <https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20>
- NIST SP 800-61 Rev. 3: <https://csrc.nist.gov/pubs/sp/800/61/r3/final>
- NIST SSDF SP 800-218: <https://csrc.nist.gov/pubs/sp/800/218/final>
- MITRE ATT&CK (real-world behavior knowledge base): <https://attack.mitre.org/resources/>
- CISA KEV: <https://www.cisa.gov/known-exploited-vulnerabilities-catalog>
- FIRST EPSS methodology/FAQ: <https://www.first.org/epss/faq>
- NIST PQC standards and transition publications: <https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization>
- NIST SP 800-61 incident guidance and NIST CSF 2.0 described above.
- NIST FIPS 140-3 and side-channel definition: <https://csrc.nist.gov/pubs/fips/140-3/final>, <https://csrc.nist.gov/glossary/term/side_channel_attack>
- MITRE Shor algorithm paper: <https://arxiv.org/abs/quant-ph/9508027>
- Lov Grover's search algorithm paper: <https://arxiv.org/abs/quant-ph/9605043>
- Zakeri et al., minimum-cost network hardening with attack graphs: <https://doi.org/10.1016/j.comcom.2006.08.029>
- Fortz et al., min-max optimization for node-targeted attacks: <https://orbi.uliege.be/handle/2268/307698>
