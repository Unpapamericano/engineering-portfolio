# Rust contingency plan for the engineering portfolio

**Decision:** keep the existing projects usable. A rewrite becomes worthwhile when a reproducible maintenance, isolation, deployment or performance problem justifies it. Start with one deterministic component and preserve observable behavior. The delivered Rust candidate implements the offline policy simulator. All other migrations below are proposals.

## Run the reference port

Use a current stable Rust toolchain, Cargo and Node.js 22 or later. Run from the portfolio root. The first Cargo build needs registry access or a prepared dependency cache. Subsequent locked builds can run offline with cached dependencies.

~~~sh
node --test prompt-safety/test.mjs
cargo test --locked --manifest-path prompt-safety/rust/Cargo.toml
cargo build --locked --manifest-path prompt-safety/rust/Cargo.toml
~~~

On Windows:

~~~powershell
node prompt-safety/parity.mjs .\prompt-safety\rust\target\debug\portfolio-policy.exe
~~~

On Linux or macOS:

~~~sh
node prompt-safety/parity.mjs ./prompt-safety/rust/target/debug/portfolio-policy
~~~

If CARGO_TARGET_DIR is set, use its debug directory instead. To run the browser lab locally, execute `python -m http.server 8765 --bind 127.0.0.1` from the portfolio root and open `http://127.0.0.1:8765/prompt-safety/`.

### What crosses the language boundary?

The [Rust CLI](rust/src/main.rs) reads one synthetic JSON object per line. Each line contains a proposed action, the trusted host context and the approved source record. The process emits one decision with a reason and a simulated effect count. The [differential test](parity.mjs) constructs the same 16 inputs for the JavaScript oracle and Rust binary. It compares all three response fields against each other and checks the expected outcome independently. A trailing malformed JSON line must produce a blocked result.

| Property | Contract in this pilot | Gate for a real service |
|---|---|---|
| Input and trust | Host supplies an initialized context and a synthetic record. The model supplies the four-field proposal. | Separate trusted context from the request at the process boundary. Authenticate identity. Limit payload bytes, validate every field and reject duplicate keys at ingress. Never expose the teaching CLI directly to clients. |
| Numbers | The fixture uses small integer unit counts. | Define units and rounding. Test negatives, missing values, integer overflow and JavaScript's safe integer boundary. Use decimal or integer minor units for money with an explicit scale. |
| Outcome | read, pending, blocked or simulated; at most one simulated effect per fixture | Atomic effect journal, idempotency key and reconciliation under simultaneous requests, timeouts and restarts. |
| Logs | Categorical reason; no raw document contents | Versioned audit schema, retention, access policy, privacy review and recovery test. |
| Compatibility | Exact result, reason and count for the published fixture set | Include historical snapshots, malformed envelopes and provider-specific variations. The pilot does not establish parity for arbitrary JSON values or all floating-point representations. |

## Migration sequence and stop conditions

| Stage | Work | Evidence required to proceed |
|---|---|---|
| 0. Inventory | Record owner, license, interfaces, deployment, data classes, dependency graph and current pain point. Capture a recoverable baseline. | Existing revision builds; restore tested on disposable storage; owner confirms which outputs are contractual. |
| 1. Characterize | Save synthetic fixtures and expected outputs from the old version. Capture status codes, headers, IDs, field ordering where clients depend on it, nulls and failure behavior. | Each public operation has a normal, boundary and denied case. Set numeric tolerances and acceptable differences before comparisons. |
| 2. Extract | Port a pure function first. Keep native UI, identity and external connectors in the existing application. | Locked build, tests on deployment targets, dependency and license review. No new privileges. |
| 3. Shadow | Send the same sanitized inputs to both implementations. Only the existing service may write. Compare output and latency by case class. | Zero unauthorized effects and unexplained contract differences. Explain every accepted difference in a versioned change record. |
| 4. Canary | Route an agreed small cohort to the replacement. Retain the old reader and writer. Use a single authorized writer per logical action. | Review errors, tail latency, memory, false blocks and manual review load against thresholds agreed at stage 0. Stop on cross-scope access, commitment mismatch or irreversible data divergence. |
| 5. Roll back or expand | Switch routing back if a gate fails. Reconcile writes using request IDs. Freeze schema removal until the rollback window closes. | Restore and replay a synthetic batch without double effects. Retire the old format only after compatibility and retention approvals. |

**Storage migration drill.** Take a consistent snapshot; record schema and row counts. Restore into an isolated copy. Add new columns or tables compatibly. Reconcile keys, nulls, totals, units and timestamps. Exercise old-reader/new-writer and new-reader/old-writer combinations. Stop if either reader would misinterpret a completed operation. Keep the pre-change snapshot and transaction journal until reconciliation finishes.

## Where each atlas project fits

Projects in the same row share a migration technique. Listing a project here confers no right to copy third-party or proprietary code. For private projects, plan against their approved public case studies until the owner authorizes a source-level migration.

| Atlas projects | Candidate Rust boundary | First acceptance check |
|---|---|---|
| autonomous-scientific-agent; Tests_chatbot; document-qa | Source ID validation and chunk preparation. Keep the retrieval provider replaceable. | Fixed documents produce traceable spans; unknown sources abstain; measure retrieval recall before changing embeddings. |
| data-bank-rag; ms-research-api; autonomus_car_germany; dynamic-pricing-api | Outline-only entries. Define a contract and a synthetic reference example before estimating a port. | A runnable original or signed-off specification is available. |
| dynamic-pricing-app | Port HTTP validation first. Preserve the Python model until feature ordering and prediction tolerances are characterized. | The known fixture returns $30.89; unsupported methods and malformed inputs preserve the documented error contract. |
| polars-expert-agent | Port selected Polars aggregations behind the current CSV interface. | Six-row case totals €148,500; compare decimal precision, schema inference, nulls and group ordering. |
| chicago-crime-analysis; Peer-graded--assignment; AI-Portfolio; App_product_Track_prognose | Keep notebooks, coursework and visualizations reproducible. Extract tabular transformations only where useful. | Compare input hash, row count, grouped results, units and rendered labels against the same snapshot. |
| job-intelligence-platform | Isolate one scoring rule or worker operation while retaining the existing UI and database. | Scores and reasons match; interrupted work resumes once; old application rows remain readable. |
| php_symfony_Inventory_Managment_System_Doncho_Panayotov; deno-todo-api | Port stock variance and validated task intake as separate contracts. | A 20-unit book balance against 18 observed yields −2. Duplicate shelves are rejected. The first valid synthetic task receives ID 3 in a new handler. |
| fastapi-mysql; FASTAPI; php_symfony_first_project; symfony_donchoapp | Introduce one read-only route in shadow mode. Map transaction boundaries and database-specific behavior before write routes. | Status codes, pagination, null handling and row visibility match. Roll back a failed transaction in a disposable database. |
| nextjs_beautycare; engineering-portfolio; Unpapamericano; Portfolio | Preserve browser output, links and accessibility. An optional Rust static generator can reproduce the atlas HTML. Profile Markdown can remain ordinary text. | All 28 project targets and 25 explained connections survive; deep links, keyboard selection and 320-pixel layout work. |
| FreecodeCampProjects; CS-50-Projects; Python_Projects; skills-copilot-codespaces-vscode | Port one original exercise at a time as a comparison. Preserve educational attribution and course requirements. | Fixed inputs produce the same outputs; check empty input, text encoding and boundary cases. |

**Additional independent project.** For the Enterprise Agentic AI Governance demo, port one SQLite transition only after capturing the current HTTP approval/rejection and concurrency tests. Preserve requester/reviewer separation, run provenance and the denied-transition audit. For an existing backup or encryption system, use maintained audited libraries; verify historical decryption, metadata compatibility and recovery on disposable copies before considering a format change.

## Language-specific choices

- **Python and ML:** start with a CLI exchanging structured data. If serialization becomes a measured bottleneck, try a narrow Python extension and benchmark packaging and import behavior on Windows and Linux. [PyO3 guide](https://pyo3.rs/)
- **Browser and TypeScript:** keep semantic HTML and the existing interaction model. Consider WebAssembly only for a measured compute-heavy function. Keep keyboard behavior, static links and no-JavaScript reading paths in the acceptance suite. [Rust and WebAssembly](https://rustwasm.github.io/docs/book/introduction.html)
- **Build and release:** commit the binary crate's Cargo.lock, restrict file and network access, run locked tests, and record the compiler and target triple. Separate the Rust build from model downloads. [Cargo test reference](https://doc.rust-lang.org/cargo/commands/cargo-test.html)

## Benchmark before claiming a benefit

Proposed protocol: fixed synthetic fixtures at 100, 1,000 and 10,000 rows; release builds; 5 warm-up runs and 30 measured runs per implementation and size. Record hardware, OS, compiler, dependency lock, fixture digest, median and p95 elapsed time, peak resident memory and any failed runs. Measure startup separately from a warm process. Include IPC and serialization if the deployment uses them. Verify output equivalence before timing. No Rust performance gain has been measured here.

## Copyable prompt for one migration

~~~text
Act as the maintainer of [project] at [revision]. Port only [named boundary] to Rust.
Read [source files], [license], [public interface] and [synthetic fixtures]. First list
the observable contract and the unknowns. Keep identity, data access and side effects
outside the port unless explicitly required. Use the existing implementation as an
oracle. For each fixture compare status, output, error and side-effect count.
Deliver the smallest working crate, a locked build, a command to rerun the comparison
and a rollback procedure. Flag behavioral differences and unmeasured performance.
Stop at a shadow candidate if any release gate fails.
~~~

## Review record

For each candidate record the current revision, candidate revision, interface, fixture version, observed differences, benchmark results, owner and rollback demonstration. The local pilot is a starting point for engineering decisions. No original application, database, repository license or visibility needs to change to run it.

[Prompt and defense guide](GUIDE.md) · [Local verification record](VERIFICATION.md)
