# Research notes: defensive security, mathematics and physics

**Source review date:** 14 December 2026. **Purpose:** connect established research to a safe portfolio prototype. This is technical research, not legal advice or an expert certification.

## Evidence classes

1. **Standards and expert-maintained frameworks:** NIST, CISA, FIRST and MITRE sources below. These provide reviewed terminology or guidance; they do not prove this prototype conforms to a standard.
2. **Published mathematical/physics results:** Shor and Grover's papers, together with NIST post-quantum standards. They establish important theoretical security consequences but do not imply that a practical cryptographically relevant quantum computer is presently available.
3. **Prototype proposals:** the portfolio's ordinal index, min-cut hardening-cost model, and robust control selection. Their implementation is testable; their parameters and effectiveness have not been expert-reviewed.

## How the evidence informs design

### Risk is a lifecycle problem

NIST CSF 2.0 uses six connected functions: Govern, Identify, Protect, Detect, Respond and Recover. NIST SP 800-61 Rev. 3 places incident response within wider risk management; it does not reduce incident handling to a single alert or scanner. The agent therefore outputs reviewable plans spanning evidence validation, remediation and response ownership rather than autonomously “fighting” a target.

### Exploit intelligence is not a severity score

CISA KEV records vulnerabilities known to be exploited in the wild. FIRST EPSS estimates a model-based probability of exploitation activity in the next 30 days. CVSS describes vulnerability severity characteristics. These signals answer different questions; asset exposure, reachability, compensating controls and business impact still matter. The prototype does not download current feeds or fabricate a local EPSS probability. A future adapter should preserve the source, timestamp, model version and local applicability decision.

### Graphs and constrained optimization

The reviewed graph-theoretic foundation is max-flow/min-cut duality. In the small trust graph supplied by an operator, a minimum cut identifies the lowest modeled hardening-cost edges whose removal separates an entry point from a critical asset. This can focus review on chokepoints. The model is only as complete as its graph, and an edge removal in the model does not itself change a deployed system.

The control-selection proposal is robust optimization: choose a limited set of authorized controls that maximizes the minimum modeled mitigation over a set of named scenarios, subject to budget. This is deliberately a worst-case objective. It avoids false precision from invented attack probabilities but still depends on subjective coverage units. Independent security and business owners must calibrate those inputs before organizational use.

### Quantum physics and cryptographic migration

Shor's algorithm gives polynomial-time quantum algorithms for factoring and discrete logarithms in the idealized computational model. These problems underpin important public-key schemes. Grover's algorithm gives a quadratic query improvement for unstructured search, not an exponential universal break of all encryption. NIST standardized ML-KEM (FIPS 203), ML-DSA (FIPS 204) and SLH-DSA (FIPS 205); NIST's final IR 8547 (October 2026) documents transition planning. The appropriate portfolio work is crypto-asset inventory, identify long-lived confidential data, map protocol and certificate dependencies, and plan standards-based, interoperable migration. Do not write a proprietary cipher or claim quantum-safe status from a package name alone.

### Physical side channels

Real systems can leak through timing, power consumption, electromagnetic emissions or other physical observables. NIST FIPS 140-3 has non-invasive and physical-security requirements for cryptographic modules, and NIST's side-channel definition includes these signal classes. Assessing those channels requires hardware, measurement methodology and specialist review. The current software-only prototype can record a physical-test requirement but cannot measure or certify resistance.

## Cited sources

- NIST, [Cybersecurity Framework 2.0](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20).
- NIST, [SP 800-61 Rev. 3: Incident Response](https://csrc.nist.gov/pubs/sp/800/61/r3/final).
- NIST, [SP 800-218: Secure Software Development Framework](https://csrc.nist.gov/pubs/sp/800/218/final).
- CISA, [Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog).
- FIRST, [EPSS FAQ](https://www.first.org/epss/faq).
- MITRE, [ATT&CK introduction and use](https://attack.mitre.org/resources/).
- Peter W. Shor, [Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer](https://arxiv.org/abs/quant-ph/9508027).
- Lov K. Grover, [A Fast Quantum Mechanical Algorithm for Database Search](https://arxiv.org/abs/quant-ph/9605043).
- NIST, [PQC standards and publications](https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization).
- NIST, [FIPS 140-3](https://csrc.nist.gov/pubs/fips/140-3/final) and [side-channel attack glossary](https://csrc.nist.gov/glossary/term/side_channel_attack).
- Zakeri, S., et al., [Minimum-cost network hardening using attack graphs](https://doi.org/10.1016/j.comcom.2006.08.029), Computer Communications (2007).
- Fortz, B., et al., [Min–max optimization of node-targeted attacks in service networks](https://orbi.uliege.be/handle/2268/307698), peer-reviewed operations research.

## Review status

The sources are public and authoritative for the stated standards and theory. The proposed scoring formula, graph edge semantics, scenario coverage scale and portfolio-specific test mapping have not been reviewed by independent cybersecurity practitioners. Treat these as hypotheses for expert review and keep the system in read-only recommendation mode until that review occurs.
