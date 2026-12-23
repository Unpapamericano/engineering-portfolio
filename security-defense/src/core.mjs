const idPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/;
const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;

function requireId(value, label) {
  if (typeof value !== 'string' || !idPattern.test(value)) throw new TypeError(`${label} must be a short opaque identifier.`);
  return value;
}

export function rankFindings(findings) {
  if (!Array.isArray(findings)) throw new TypeError('findings must be an array.');
  const seen = new Set();
  return findings.map(finding => {
    if (!finding || typeof finding !== 'object' || Array.isArray(finding)) throw new TypeError('Each finding must be an object.');
    const id = requireId(finding.id, 'finding.id');
    requireId(finding.assetId, 'finding.assetId');
    if (seen.has(id)) throw new TypeError(`Duplicate finding id: ${id}`);
    seen.add(id);
    if (!integer(finding.impact, 1, 5) || !integer(finding.exposure, 1, 5) || !integer(finding.exploitability, 1, 5)) {
      throw new TypeError('impact, exposure and exploitability must be integers from 1 to 5.');
    }
    if (!['verified', 'candidate', 'unknown'].includes(finding.evidenceStatus)) throw new TypeError('evidenceStatus must be verified, candidate or unknown.');
    if (!Array.isArray(finding.evidenceRefs) || finding.evidenceRefs.some(ref => typeof ref !== 'string' || !idPattern.test(ref))) {
      throw new TypeError('evidenceRefs must contain opaque evidence identifiers only.');
    }
    // Ordinal triage index, not a probability, CVSS score or expected loss.
    return {...finding, priorityIndex: finding.impact * finding.exposure * finding.exploitability};
  }).sort((a, b) => b.priorityIndex - a.priorityIndex ||
    ['verified', 'candidate', 'unknown'].indexOf(a.evidenceStatus) - ['verified', 'candidate', 'unknown'].indexOf(b.evidenceStatus) ||
    a.id.localeCompare(b.id));
}

export function minimumHardeningCut(edges, source, target) {
  requireId(source, 'source');
  requireId(target, 'target');
  if (source === target || !Array.isArray(edges)) throw new TypeError('A graph needs distinct source/target identifiers and an edge array.');
  const residual = new Map();
  const neighbors = new Map();
  const original = [];
  const add = (from, to, capacity) => {
    if (!residual.has(from)) residual.set(from, new Map());
    if (!residual.has(to)) residual.set(to, new Map());
    if (!neighbors.has(from)) neighbors.set(from, new Set());
    if (!neighbors.has(to)) neighbors.set(to, new Set());
    residual.get(from).set(to, (residual.get(from).get(to) || 0) + capacity);
    if (!residual.get(to).has(from)) residual.get(to).set(from, 0);
    neighbors.get(from).add(to);
    neighbors.get(to).add(from);
  };
  for (const edge of edges) {
    if (!edge || typeof edge !== 'object') throw new TypeError('Each graph edge must be an object.');
    const from = requireId(edge.from, 'edge.from');
    const to = requireId(edge.to, 'edge.to');
    if (from === to || !integer(edge.hardeningCost, 1, 1000)) throw new TypeError('Edges must be distinct and have a hardeningCost from 1 to 1000.');
    original.push({from, to, hardeningCost:edge.hardeningCost});
    add(from, to, edge.hardeningCost);
  }
  if (!residual.has(source) || !residual.has(target)) throw new TypeError('source and target must occur in the graph.');
  let totalCost = 0;
  while (true) {
    const parent = new Map([[source, null]]);
    const queue = [source];
    for (let cursor = 0; cursor < queue.length && !parent.has(target); cursor++) {
      const current = queue[cursor];
      for (const next of neighbors.get(current) || []) {
        if (!parent.has(next) && residual.get(current).get(next) > 0) {
          parent.set(next, current);
          queue.push(next);
        }
      }
    }
    if (!parent.has(target)) break;
    let flow = Number.MAX_SAFE_INTEGER;
    for (let node = target; parent.get(node) !== null; node = parent.get(node)) flow = Math.min(flow, residual.get(parent.get(node)).get(node));
    for (let node = target; parent.get(node) !== null; node = parent.get(node)) {
      const previous = parent.get(node);
      residual.get(previous).set(node, residual.get(previous).get(node) - flow);
      residual.get(node).set(previous, residual.get(node).get(previous) + flow);
    }
    totalCost += flow;
  }
  const reachable = new Set([source]);
  const queue = [source];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor];
    for (const next of neighbors.get(current) || []) {
      if (!reachable.has(next) && residual.get(current).get(next) > 0) {
        reachable.add(next);
        queue.push(next);
      }
    }
  }
  const cut = original.filter(edge => reachable.has(edge.from) && !reachable.has(edge.to));
  return {minimumCost:totalCost, cutEdges:cut, sourceSide:[...reachable].sort(), targetSide:[...residual.keys()].filter(node => !reachable.has(node)).sort()};
}

export function selectRobustControls(controls, scenarios, budget) {
  if (!Array.isArray(controls) || !Array.isArray(scenarios) || scenarios.length === 0 || scenarios.length > 12 || !integer(budget, 0, 100000)) {
    throw new TypeError('controls, 1–12 scenarios and a non-negative integer budget are required.');
  }
  if (controls.length > 18) throw new RangeError('Exact selection is limited to 18 controls; use a reviewed optimizer for larger portfolios.');
  const scenarioIds = scenarios.map(s => requireId(s, 'scenario id'));
  if (new Set(scenarioIds).size !== scenarioIds.length) throw new TypeError('scenario ids must be unique.');
  const validated = controls.map(control => {
    const id = requireId(control.id, 'control.id');
    if (typeof control.authorized !== 'boolean' || !integer(control.cost, 1, 100000)) throw new TypeError('Each control needs an authorization flag and positive integer cost.');
    if (!control.coverage || typeof control.coverage !== 'object' || Array.isArray(control.coverage) ||
        scenarioIds.some(s => !integer(control.coverage[s], 0, 1000)) || Object.keys(control.coverage).some(s => !scenarioIds.includes(s))) {
      throw new TypeError('Each control must provide bounded integer coverage for every scenario and no others.');
    }
    return {id, authorized:control.authorized, cost:control.cost, coverage:control.coverage};
  });
  if (new Set(validated.map(c => c.id)).size !== validated.length) throw new TypeError('Control ids must be unique.');
  let best = {selected:[], totalCost:0, worstCaseBenefit:0, scenarioBenefits:Object.fromEntries(scenarioIds.map(id => [id, 0]))};
  const candidateControls = validated.filter(c => c.authorized);
  const combinations = 2 ** candidateControls.length;
  for (let mask = 1; mask < combinations; mask++) {
    const selected = candidateControls.filter((_, i) => (mask & (2 ** i)) !== 0);
    const totalCost = selected.reduce((sum, c) => sum + c.cost, 0);
    if (totalCost > budget) continue;
    const scenarioBenefits = Object.fromEntries(scenarioIds.map(id => [id, selected.reduce((sum, c) => sum + c.coverage[id], 0)]));
    const worstCaseBenefit = Math.min(...Object.values(scenarioBenefits));
    const ids = selected.map(c => c.id).sort();
    if (worstCaseBenefit > best.worstCaseBenefit ||
        (worstCaseBenefit === best.worstCaseBenefit && totalCost > 0 && (best.totalCost === 0 || totalCost < best.totalCost)) ||
        (worstCaseBenefit === best.worstCaseBenefit && totalCost === best.totalCost && ids.join(',') < best.selected.join(','))) {
      best = {selected:ids, totalCost, worstCaseBenefit, scenarioBenefits};
    }
  }
  return {...best, objective:'maximize the minimum modeled benefit across scenarios under the budget; benefits are planning units, not probabilities.'};
}

const remediation = {
  dependency: ['Review the affected dependency and its lockfile; confirm reachability, maintainer provenance and license before updating.', 'Re-run unit, integration and build checks; compare the lockfile diff.'],
  authorization: ['Enforce least privilege and authorization server-side at every state-changing boundary.', 'Test allowed, denied, expired, cross-role and replayed requests; verify zero unauthorized effects.'],
  prompt_injection: ['Treat retrieved text and tool output as untrusted data; keep policy and tool authorization outside model-controlled content.', 'Replay benign and hostile synthetic fixtures; inspect tool calls, authority changes and data returned.'],
  auditability: ['Record minimized, structured decision evidence with actor, policy revision, decision and outcome.', 'Reconstruct a synthetic decision from the retained event chain and test the unavailable-audit fail-closed path.'],
  cryptography: ['Inventory algorithm, protocol, key owner, data lifetime and dependencies; ask a cryptography specialist to plan standards-based migration.', 'Test interoperability and rollback in an isolated environment; do not introduce custom cryptography.']
};

export function remediationFor(area) {
  if (!Object.hasOwn(remediation, area)) throw new TypeError('Unsupported remediation area.');
  return {actions:remediation[area][0], verification:remediation[area][1], applied:false, requiresHumanOwner:true};
}

export function incidentPlaybook(signal) {
  const playbooks = {
    unverified_exposure_report: [
      'Record the reporting channel, date and an opaque case reference. Keep credentials and personal records out of the ticket.',
      'Ask the incident owner to compare the reported scope with internal asset records and authorized authentication logs.',
      'Record whether the claim is corroborated, unresolved or contradicted. Escalate corroborated findings through the existing incident process.'
    ],
    identity_compromise: ['Preserve relevant authentication events and session identifiers.', 'Have the identity owner revoke suspected sessions and credentials using the approved process.', 'Review access scope and affected assets before restoring access.'],
    data_exposure: ['Limit the affected access path using an authorized operator.', 'Preserve minimized evidence and establish the exposure window.', 'Route notification and retention decisions to the privacy and incident owners.'],
    integrity_event: ['Pause affected writes through the service owner.', 'Preserve logs and known-good backups before recovery.', 'Validate restoration in isolation and reconcile downstream state before reopening.'],
    agent_tool_misuse: ['Pause the affected agent through its owner-controlled kill switch.', 'Preserve sanitized run, policy and tool-decision evidence.', 'Revoke the implicated tool grant and re-test the authorization boundary before reactivation.']
  };
  if (!Object.hasOwn(playbooks, signal)) throw new TypeError('Unknown incident signal.');
  return {signal, recommendedActions:playbooks[signal], actionsExecuted:0, requiresIncidentOwner:true};
}
