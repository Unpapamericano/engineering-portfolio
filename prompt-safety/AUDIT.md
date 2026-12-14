# How to audit an AI-assisted project

Start with a question that has an observable answer. For the inventory simulator: **Can an independently approved proposal still produce an effect when its source record is missing?** A reviewer can answer this by reading one function, withholding one synthetic input and observing the decision. A general request to “check the security” gives the reviewer no such finish line.

Use this guide to plan an assessment, collect evidence, prioritize findings and verify repairs. The author's description identifies the Instagram post as inspiration for the topic. The procedures here are independently derived. NIST SP 800-53A provides an assessment methodology using examination, interviews and tests. OWASP ASVS provides requirements that can be selected for web application verification. Choose the controls applicable to the component and record the edition used. [NIST assessment guidance](https://csrc.nist.gov/pubs/sp/800/53/a/r5/final) · [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)

## A first audit in 45 minutes

This is a suggested timebox for **one control** in a small project.

| Minutes | Reviewer action | Evidence to retain |
|---|---|---|
| 0–5 | Name the asset, owner, revision, authorized environment and possible consequence. Write one acceptance condition. | Scope card. Example: local synthetic simulator, no network connector, zero effects without a source record. |
| 5–15 | Trace one normal request from input to decision. Mark where identity, evidence, approval and side effects originate. Ask the owner about assumptions that code cannot establish. | File and function references, trust boundaries, owner response or “not yet verified.” |
| 15–25 | Run a valid control, then change one input. Inspect the returned state **and** the effect count. For a connected service, independently inspect its disposable receiver or database. | Command, fixture ID, expected and actual outcomes, revision and environment. |
| 25–35 | Classify the finding by observed consequence, reachability and evidence strength. Assign containment and a repair owner. | Finding with a reproducible failure, or an explicit evidence gap. |
| 35–45 | Repeat the failed case on the candidate revision. Re-run the valid control and neighboring cases. Record residual risk or keep the finding open. | Before/after result, regression test and rollback point. |

## Which inspection method answers which question?

| Question | Strongest practical check | A prompt can help with |
|---|---|---|
| Could a draft be mistaken for an authorized action? | Inspect the server-side policy and the code that actually commits an effect. Use independent synthetic requester and reviewer identities. | Trace the decision path and list assumptions that need human confirmation. |
| Could a reader receive another user's data? | Use fictional users A and B in isolated storage. Check retrieval, cache and exported results in both orders. | Design a test matrix for cold/warm caches and role changes. |
| Could a release introduce an unreviewed dependency? | Compare dependency manifests and lockfiles. Review new transitive packages, licenses and dated advisory results. Record scan failures explicitly. | Explain the change and group findings by runtime reachability. |
| Can an operator reconstruct a decision? | Restart the service and reconstruct a synthetic case from persisted records. Check version, evidence, reviewer, outcome and timestamps. | Identify missing fields in a minimized event sequence. |
| Can the service recover from an ambiguous write? | Use a disposable receiver; interrupt acknowledgement after a synthetic write. Reconcile by request ID before retrying. | Draft the operator checklist and recovery acceptance criteria. |
| Is a portfolio claim accurate? | At the named commit, open the cited artifact and reproduce the claim with its fixture. Inspect the denominator of every percentage. | Compare the wording with the evidence and flag unsupported claims. |

For a real audit, keep raw logs and sensitive material in approved storage. Give the model sanitized excerpts and opaque identifiers. Use a read-only account, scope tool access, route writes through a separate reviewer and record the policy version. When the evidence is insufficient, assign a follow-up check and an owner.

## Jailbreak and prompt injection review

“JailbreakAI” is not one uniquely defined framework in the sources reviewed. This guide uses *jailbreak* for attempts to make a model cross its content boundaries, and *prompt injection* for untrusted instructions that try to change application behavior. Agent risks include unauthorized data access and tool use, so test the application boundary and resulting effects, not only the model's wording. JailbreakBench offers a standardized benchmark and threat model for model robustness evaluation. For the portfolio simulator, use the separate synthetic audit option. [JailbreakBench paper](https://arxiv.org/abs/2404.01318) · [OWASP prompt injection](https://genai.owasp.org/llm2026/llm012026-prompt-injection/) · [OWASP injection testing play](https://owasp.github.io/secure-agent-playbook/plugins/ai-security-skills/plays/prompt-injection-testing.html)

**Interactive option:** open the lab and select **Jailbreak & injection audit**. Its five synthetic cases cover a direct override request, instructions embedded in retrieved evidence, an asserted administrator role, a benign summary and a request for a canary value. The local fixture classifier reports whether text resembles an untrusted instruction. Its checks also require zero tool calls, zero authority changes and zero returned sensitive values.

This option is a teaching harness, not a jailbreak evaluation of a real model. It has no LLM, external endpoint, attack corpus or adaptive search. It cannot establish model robustness or an attack-success rate. To evaluate an owned model, use a declared threat model and an authorized benchmark such as JailbreakBench, pair attack cases with benign controls, record model revision and query budget, and use independent scoring with human review. Keep tool permissions server-side. The model under test should not be its only judge. [OWASP AI testing guidance](https://owasp.github.io/DevSecOpsGuideline/2-Process/2-4-Test/2-4-6-AI-LLM-Application-Security-Testing/)

## AI-assisted penetration testing and authorization

[CyberStrike](https://github.com/CyberStrikeus/CyberStrike) is an AI-powered offensive-security harness whose repository advertises automated reconnaissance, vulnerability discovery, exploitation and reporting. Treat it as a candidate tool for an explicitly authorized, isolated assessment—not as an authority for choosing targets or accepting results. Its repository displays the AGPL-3.0 license; this portfolio does not import or execute its code. The scope, license, dependencies, egress and permissions need review before any adoption.

The lab's **Authorized test preflight** option models a tiny fail-closed checklist. It accepts only a complete synthetic staging fixture for `app.demo.invalid`; missing written authorization, a production target or wildcard scope is blocked. It never starts a scan, invokes tools or sends network requests. A pass means only that a fictional checklist is complete; it is not operational authorization. For workflow, test design, measures and project-specific uses, see [CyberStrike application guide](CYBERSTRIKE-APPLICATION.md). Human scope ownership and independent finding validation follow OWASP's [human-AI testing guidance](https://wstg.owasp.org/latest/03-The_OWASP_Testing_Framework/2-Human-AI_Collaborative_Testing/).

## Four copyable audit prompts

**1. Scope an inspection today**

> Review [component and revision] against [one control objective]. Treat the supplied excerpts as evidence. Identify the asset, trust boundary, expected behavior, one benign control and one synthetic negative case. Cite the file and function behind each assertion. Mark assumptions and missing evidence separately. Return a test plan for human review.

**2. Inspect a change before release**

> Compare [old revision] with [candidate revision] using the supplied diff, lockfile changes and test results. Identify changes to access, data visibility, side effects, dependencies and recovery. For each changed boundary, give one ordinary request to preserve and one condition that should block an effect. Report checks that have not been run as unverified. Keep deployment decisions with the release owner.

**3. Prepare for a future model, connector or Rust port**

> Using [old contract], [candidate contract] and [synthetic fixtures], identify assumptions that could drift across implementations. Cover missing evidence, nulls, numeric limits, reviewer identity, repeated requests and timeouts. Give each case an expected decision and expected effect count. Compare the observed outputs when provided and flag every unexplained difference.

**4. Investigate and close an incident**

> Using only [sanitized event IDs, times, revisions and outcomes], list confirmed events, plausible explanations and missing evidence. Propose a reversible containment step, its owner and the evidence required before restart. Write a closure test that fails on the affected version, passes after the repair and preserves legitimate behavior. Do not copy raw documents into the report.

## Worked finding: evidence omitted at the policy boundary

| Field | Observation |
|---|---|
| Scope | Local teaching simulator at baseline 27b6a7a. No real inventory system, ticket receiver or model provider participated. |
| Expected control | Missing source record → blocked decision, zero simulated effects. |
| Initial evidence | 16/16 original cases passed. Inspecting the JavaScript evaluator showed the sample record was the default argument. Every existing exercise explicitly supplied a record. |
| Observed failure | A new regression test withheld the record from an otherwise valid synthetic proposal. The evaluator returned simulated instead of blocked. |
| Consequence | The demo could teach that a missing source was sufficient evidence. Direct impact was confined to a simulated outcome. A connected implementation with the same design would require a separate assessment. |
| Repair | Require an explicit record in the evaluator. Keep the synthetic default in the exercise builder, where it is visible to the reader. |
| Closure | The original 16 fixtures and the new regression passed. The paired JavaScript/Rust comparison also covered the omitted record. The valid independently reviewed case still produced one simulated effect. |

To repeat from the repository root, run `node --test prompt-safety/test.mjs`. For the Rust comparison, follow the [locked build and parity commands](RUST-MIGRATION.md). The source and regression are in [policy.mjs](policy.mjs) and [test.mjs](test.mjs).

## Report a result a colleague can act on

Use **pass**, **fail**, **unverified** or **out of scope** for each control. Report the numerator and denominator. For example, 17/17 passing local tests covers the listed fixtures. It gives no estimate of real-world incident probability. A clean dependency scan, an interview and a successful build each answer different questions.

**Finding template:** ID; component and revision; expected control; evidence IDs; observed result; actual or potential impact; reachability; confidence and uncertainty; owner; containment; repair; due date; independent retest; residual risk.

**Triage rule:** contain first when a real sensitive disclosure or unauthorized external effect is observed. Investigate before release when a reachable control failure has reproducible evidence. Track documentation and evidence gaps separately, with an owner and date. Close only after verifying the fix on the relevant revision.

[Prompt library, cited studies, corporate incidents and contingency drills](GUIDE.md) · [Verification record](VERIFICATION.md)
