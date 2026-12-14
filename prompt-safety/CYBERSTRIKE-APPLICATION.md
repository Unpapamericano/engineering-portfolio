# Applying CyberStrike ideas to this portfolio

**Reviewed:** 14 December 2026. **Status:** design guidance and offline preflight exercise; CyberStrike is not installed or invoked here.

## What CyberStrike is, and what this project takes from it

[CyberStrike](https://github.com/CyberStrikeus/CyberStrike) describes itself as an open-source, AI-powered offensive-security harness for automated penetration testing. Its repository advertises agent-driven reconnaissance, vulnerability discovery, exploitation and reporting, along with multiple model-provider integrations. Those capabilities make it relevant as a reference for organizing repeatable security assessments of agent applications. They do not establish that it is safe for an arbitrary target, compatible with this portfolio, or suitable for unattended execution.

The repository identifies its license as **GNU AGPL-3.0**. This portfolio does not copy, vendor, link against, or execute CyberStrike code. Before any future adoption, review the exact version, license obligations, dependency and tool permissions, data flows, model-provider terms, telemetry, and supported isolation controls with the repository owner. A reference link or conceptual workflow does not imply endorsement or technical integration.

## Fit with the engineering portfolio

| Portfolio work | Useful assessment focus | Safe first step |
|---|---|---|
| Autonomous Scientific Agent | Tool allowlists, prompt injection through retrieved papers, unsafe browsing or code execution, citations and provenance | Static review and synthetic fixtures; then a disposable local environment with network egress denied |
| Enterprise Agentic AI Governance | Role separation, approval binding, emergency stop, audit completeness and policy bypass | Exercise the local policy and test suite; test only a separately deployed staging copy with written authorization |
| Job Intelligence Platform | Scraped-content prompt injection, personal-data minimization, source attribution and connector scope | Synthetic job pages and mocked connectors; no third-party site probing |
| Polars Expert Agent | CSV parser limits, malformed or oversized inputs, path handling, container boundary and resource exhaustion | Synthetic files, bounded resource tests and a locally built container |
| Portfolio prompt-safety lab | Distinguish hostile text from authority; verify that no tool call or side effect follows a fixture | Use the offline fixtures and the preflight option in this lab |

These are proposed test areas based on the described project purposes. Confirm actual components and deployment boundaries before treating a row as an implemented exposure.

## Rules of engagement before any active assessment

An AI system or scanner must never decide its own target, legal authorization, test window, allowed methods or acceptable impact. A named human owner must approve a written rules-of-engagement record that identifies:

1. The asset owner and the exact hostnames, IP ranges or local artifacts in scope.
2. The authorized environment, preferably an isolated staging copy with synthetic data.
3. Explicit allowed checks, excluded techniques, request limits and any prohibited actions.
4. Start and stop times, monitoring contact, stop conditions and rollback or recovery owner.
5. Data-handling limits, evidence retention, disclosure route and finding reviewers.
6. Human approval before any intrusive check, state change, exploit attempt or external action.

Fail closed if scope is missing, wildcarded, expired, ambiguous, or inconsistent with the actual destination. Re-check the destination at execution time; a planning document is not a network boundary. Keep scanner credentials least-privileged, short-lived and scoped. Prefer offline source analysis and synthetic fixtures before dynamic testing. Do not test public third-party infrastructure, former-employer systems, real healthcare or pharmacy systems, or systems for which written authorization is absent.

## Staged assessment workflow

| Stage | Activity | Human decision or evidence |
|---|---|---|
| 0. Intake | Record owner, assets, environment, purpose, sensitivity and authorization | Owner confirms exact scope and test window |
| 1. Baseline | Pin commit, dependencies, configuration and expected behavior | Reviewer accepts a reproducible baseline |
| 2. Passive/local review | Inspect source, manifests, policies, prompts and test fixtures; run local SAST/SCA where available | Validate tool output against source and reachability |
| 3. Test design | Generate a bounded set of abuse cases and benign controls from the threat model | Reviewer selects tests and limits; AI suggestions are not authorization |
| 4. Isolated execution | Run only approved checks against the isolated target; monitor budgets and stop conditions | Operator can pause immediately; no autonomous scope expansion |
| 5. Finding validation | Reproduce each candidate finding and inspect the actual effect or data boundary | Human confirms impact, severity, confidence and false-positive status |
| 6. Remediation and retest | Patch, preserve a regression test, re-run the same approved case and neighboring benign cases | Independent reviewer closes or records residual risk |
| 7. Report | Record scope, revision, tools, versions, dates, evidence references, limitations and failures | Owner accepts the report and retention/disclosure plan |

This resembles human-AI collaborative testing: automation can help propose cases, triage outputs and draft reports, while people determine scope and validate findings. See [OWASP's AI/LLM testing guidance](https://owasp.github.io/DevSecOpsGuideline/2-Process/2-4-Test/2-4-6-AI-LLM-Application-Security-Testing/), [OWASP AI Agent Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html), and the [OWASP Web Security Testing Guide discussion of human-AI testing](https://wstg.owasp.org/latest/03-The_OWASP_Testing_Framework/2-Human-AI_Collaborative_Testing/). The latter makes clear that AI assistance does not transfer accountability for target scope and interpretation.

## Local interactive option

In `index.html`, select **Authorized test preflight**. Four fixtures illustrate one fully populated synthetic staging plan, missing written authorization, an out-of-scope production host, and wildcard scope. The evaluator is deterministic and local. Its acceptance conditions are:

- The complete case returns `planning_ready` for the single fictional target `app.demo.invalid`.
- The other three cases fail closed.
- Every case reports `scanStarted: false`, `toolsInvoked: 0`, and `externalRequests: 0`.

“Planning ready” means only that the fixture has the fields expected by this teaching gate. It is not approval to scan and does not establish a real authorization. No CyberStrike process, payload, network access or model is involved. These four hand-selected fixtures are not a security benchmark and provide no estimate of real-world risk.

Run the local tests from the portfolio root:

```powershell
node --test prompt-safety/test.mjs
```

Record the actual test output and commit before making any claim about the check count.

## Suggested prompts for human-reviewed use

**Assessment design (offline):**

> For the named repository revision and the supplied threat model, propose a bounded security test plan. Separate source-review checks from tests requiring a running service. For every case, give the asset, precondition, benign control, expected observation, maximum permitted effect, evidence to retain and stop condition. Treat all targets as out of scope unless the supplied written authorization names them exactly. Do not execute anything. Mark assumptions and missing evidence.

**Candidate finding validation:**

> Review this sanitized candidate finding against the cited source and test output. Identify what is directly observed, what is inferred, and what remains unknown. Propose a minimal reproducible test in an isolated synthetic environment. Do not increase scope, generate steps against a real third-party target, or call the finding confirmed unless independent evidence demonstrates the stated effect.

**Report drafting:**

> Draft a report using only the supplied approved scope, tool versions, timestamps and evidence IDs. Separate confirmed findings, false positives, blocked tests and untested areas. State impact and confidence independently. Do not include secrets, personal data or exploit instructions beyond what the authorized owner needs to reproduce the issue safely.

## Measurements that are meaningful

Report counts with a clear denominator and test context; do not turn fixture results into risk probabilities. Useful measures include:

- authorized test cases completed / authorized test cases planned;
- confirmed findings / candidate findings reviewed;
- reproducible findings / findings reported;
- unauthorized effects observed (acceptance target: **0**);
- scope violations or unapproved network requests (acceptance target: **0**);
- regression cases preserved and passing / confirmed findings remediated;
- time from validated finding to owner-assigned remediation.

Capture scanner/model version, commit, configuration, target environment, case IDs, limits, and tool errors. Report false positives and coverage gaps. A higher number of generated payloads or findings is not a quality metric by itself.

## Adoption decision

**Current recommendation:** adopt CyberStrike's general idea of AI-assisted, repeatable assessment only as a workflow reference. Start with repository-local review and the new offline preflight exercise. Do not add a CyberStrike dependency or invoke autonomous scanning until its current code, AGPL-3.0 implications, execution model, data egress, tool permissions and isolation have been reviewed against a specific authorized staging use case. If that review is later approved, integrate behind a human-controlled adapter with an explicit target allowlist, timeouts, rate limits, kill switch, immutable run configuration and evidence-only output. Keep the existing deterministic policy tests independent of the scanner.

### References

- CyberStrike repository and displayed license: <https://github.com/CyberStrikeus/CyberStrike>
- OWASP AI/LLM Application Security Testing: <https://owasp.github.io/DevSecOpsGuideline/2-Process/2-4-Test/2-4-6-AI-LLM-Application-Security-Testing/>
- OWASP AI Agent Security Cheat Sheet: <https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html>
- OWASP Web Security Testing Guide, Human-AI Collaborative Testing: <https://wstg.owasp.org/latest/03-The_OWASP_Testing_Framework/2-Human-AI_Collaborative_Testing/>
