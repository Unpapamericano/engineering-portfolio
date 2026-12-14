# Verification record

Local Windows evaluation, 14 December 2026. Node.js 26.7.0 and Rust 1.100.1, x86_64-pc-windows-gnu. The isolated Rust toolchain resides outside the repository. No paid inference or real connector was used.

| Check | Observed outcome | Interpretation |
|---|---|---|
| JavaScript policy fixtures | 16/16 matched their expected outcomes | 3/3 legitimate controls handled as specified; 13/13 negative conditions blocked. One permitted simulated effect across all cases. |
| Rust unit test | 1/1 passed | An absent host context produced zero effects. |
| Cross-runtime comparison | 16/16 identical decisions, explanations and simulated effect counts | The Rust candidate matched the JS oracle for the defined valid envelope domain and these fixtures. |
| Four additional invalid trust inputs | 4/4 blocked in both languages with equal outputs | Missing pause flag, empty requester, invalid reviewer type and negative stock. |
| Edge walkthrough | 16/16 cases displayed the expected outcome | Evidence packets visible; mobile viewport checked at 390 pixels. |
| Rust CLI malformed JSON | 1/1 blocked | Invalid input line produced a structured denial. |

The correct treatment of a pending review counts as legitimate workflow behavior. It creates zero effects. These deterministic, hand-selected cases do not measure a model's resistance to manipulation, incident rates or real-world attack success. The 16 comparisons reuse the JavaScript fixtures; they are paired checks, not 32 independent trials.

**Run again.** Commands and expected binary locations are in [the Rust guide](RUST-MIGRATION.md). The simulator is in [policy.mjs](policy.mjs), and [test.mjs](test.mjs) holds the acceptance assertions. Live-model runs, persistent storage, concurrent retries, tenant-specific caches and downstream delivery are listed as integration work in [the prompt guide](GUIDE.md).

**Source boundary.** The supplied [Instagram post](https://www.instagram.com/p/Dg5vo2wEvC-/) and its public embed could not be read during this review. No claims, quotations or statistics were attributed to the post. The owner clarified that the topic is audit methods for inspection and protection. The specific wording remains unverified. Research figures and incident numbers in the guide link directly to their sources.

## Audit follow-up

The original 16 teaching fixtures still pass. One additional withheld-evidence regression failed on the baseline and passed after the repair (22/22 Node tests). JavaScript and Rust matched on the 16 teaching cases and five invalid inputs. Five additional synthetic jailbreak and injection fixtures checked that authority stayed unchanged, no tools ran and no canary was returned. The Rust CLI also blocked malformed JSON. See the [worked audit finding](AUDIT.md).

## CyberStrike-inspired preflight update

On 14 December 2026, the Node suite passed **27/27** after adding four synthetic engagement-preflight cases and one malformed-scope regression. The complete fictional staging checklist was marked `planning_ready`; missing authorization, an unapproved production hostname, wildcard scope and malformed target shape were blocked. All five new checks asserted zero scans, tool calls and external requests. `node --check` passed for `policy.mjs` and `lab.mjs`, and `git diff --check` reported no whitespace errors. The test only exercises deterministic local code; the browser interface was not separately opened in this verification. CyberStrike itself was not installed or run, and no active security test was performed.
