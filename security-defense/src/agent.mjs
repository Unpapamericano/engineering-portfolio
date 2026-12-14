import {incidentPlaybook, minimumHardeningCut, rankFindings, remediationFor, selectRobustControls} from './core.mjs';

// Deterministic evidence-triage agent: it analyzes sanitized structured facts
// and returns human-reviewed recommendations. It has no scanner or write tools.
export function reviewSecurityEvidence(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('A structured review packet is required.');
  const rankedFindings = rankFindings(input.findings);
  const hardeningPlan = minimumHardeningCut(input.trustEdges, input.entryNode, input.criticalAssetNode);
  const controlPlan = selectRobustControls(input.controls, input.threatScenarios, input.budget);
  const recommendations = rankedFindings.map(finding => ({
    findingId:finding.id,
    action:remediationFor(finding.area),
    validationPriority:finding.evidenceStatus === 'verified' ? 'remediate and retest' : 'verify evidence before remediation decision'
  }));
  const incident = input.incidentSignal ? incidentPlaybook(input.incidentSignal) : null;
  return {
    rankedFindings,
    hardeningPlan,
    controlPlan,
    recommendations,
    incident,
    reviewBoundary:{
      evidenceMustBeSanitized:true,
      networkRequests:0,
      commandsExecuted:0,
      changesApplied:0,
      humanApprovalRequired:true,
      limitations:['No repository scanner, endpoint agent, threat-intelligence feed or containment API is connected.', 'Risk indices and modeled benefits are prioritization aids, not probabilities or certifications.']
    }
  };
}
