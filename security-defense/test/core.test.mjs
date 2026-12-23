import assert from 'node:assert/strict';
import {test} from 'node:test';
import {incidentPlaybook, minimumHardeningCut, rankFindings, remediationFor, selectRobustControls} from '../src/core.mjs';
import {reviewSecurityEvidence} from '../src/agent.mjs';

test('finding ranking keeps an ordinal index separate from evidence confidence', () => {
  const rows = rankFindings([
    {id:'F-LOW',assetId:'A1',area:'dependency',impact:2,exposure:2,exploitability:2,evidenceStatus:'verified',evidenceRefs:['EV-1']},
    {id:'F-HIGH',assetId:'A2',area:'authorization',impact:5,exposure:4,exploitability:3,evidenceStatus:'candidate',evidenceRefs:['EV-2']}
  ]);
  assert.equal(rows[0].id, 'F-HIGH');
  assert.equal(rows[0].priorityIndex, 60);
  assert.equal(rows[0].evidenceStatus, 'candidate');
});

test('finding schema rejects evidence fields that are not opaque references', () => {
  assert.throws(() => rankFindings([{id:'F1',assetId:'A1',area:'dependency',impact:1,exposure:1,exploitability:1,evidenceStatus:'verified',evidenceRefs:['token=do-not-ingest']}]), /opaque evidence/);
});

test('minimum hardening cut severs every modeled entry-to-asset path at minimum cost', () => {
  const result = minimumHardeningCut([
    {from:'entry',to:'left',hardeningCost:2}, {from:'left',to:'asset',hardeningCost:5},
    {from:'entry',to:'right',hardeningCost:3}, {from:'right',to:'asset',hardeningCost:4}
  ], 'entry', 'asset');
  assert.equal(result.minimumCost, 5);
  assert.deepEqual(result.cutEdges.map(e => e.from + '>' + e.to).sort(), ['entry>left','entry>right']);
});

test('min-cut rejects malformed costs', () => {
  assert.throws(() => minimumHardeningCut([{from:'e',to:'a',hardeningCost:0}], 'e', 'a'), /hardeningCost/);
});

test('minimum cut agrees with exhaustive edge-cut enumeration on a small cyclic graph', () => {
  const edges = [
    {from:'s',to:'a',hardeningCost:3}, {from:'s',to:'b',hardeningCost:2},
    {from:'a',to:'b',hardeningCost:1}, {from:'a',to:'t',hardeningCost:2},
    {from:'b',to:'t',hardeningCost:3}
  ];
  const disconnected = cut => {
    const removed = new Set(cut);
    const seen = new Set(['s']);
    const queue = ['s'];
    for (let i=0;i<queue.length;i++) for (const [j,edge] of edges.entries()) {
      if (!removed.has(j) && edge.from === queue[i] && !seen.has(edge.to)) { seen.add(edge.to); queue.push(edge.to); }
    }
    return !seen.has('t');
  };
  let expected = Infinity;
  for (let mask=0;mask<2**edges.length;mask++) {
    const cut = edges.map((_,i)=>i).filter(i=>(mask & (2**i))!==0);
    if (disconnected(cut)) expected = Math.min(expected, cut.reduce((sum,i)=>sum+edges[i].hardeningCost,0));
  }
  const actual = minimumHardeningCut(edges, 's', 't');
  assert.equal(actual.minimumCost, expected);
  assert.equal(actual.cutEdges.reduce((sum,edge)=>sum+edge.hardeningCost,0), expected);
});

test('robust control selection maximizes worst-case benefit under budget', () => {
  const plan = selectRobustControls([
    {id:'C1',authorized:true,cost:3,coverage:{s1:5,s2:1}},
    {id:'C2',authorized:true,cost:3,coverage:{s1:1,s2:5}},
    {id:'C3',authorized:true,cost:5,coverage:{s1:4,s2:4}},
    {id:'C4',authorized:false,cost:1,coverage:{s1:20,s2:20}}
  ], ['s1','s2'], 6);
  assert.deepEqual(plan.selected, ['C1','C2']);
  assert.equal(plan.worstCaseBenefit, 6);
  assert.equal(plan.totalCost, 6);
});

test('robust selection fails closed on an unapproved action and enforces exact optimizer bounds', () => {
  const plan = selectRobustControls([{id:'C1',authorized:false,cost:1,coverage:{s:99}}], ['s'], 10);
  assert.deepEqual(plan.selected, []);
  assert.throws(() => selectRobustControls(Array.from({length:19}, (_,i) => ({id:'C'+i,authorized:true,cost:1,coverage:{s:1}})), ['s'], 19), /18 controls/);
});

test('remediation advice is advisory and explicitly requires a human owner', () => {
  const result = remediationFor('prompt_injection');
  assert.equal(result.applied, false);
  assert.equal(result.requiresHumanOwner, true);
  assert.match(result.verification, /synthetic fixtures/);
});

test('incident response suggestions execute no containment action', () => {
  const result = incidentPlaybook('integrity_event');
  assert.equal(result.actionsExecuted, 0);
  assert.equal(result.requiresIncidentOwner, true);
});

test('an unverified exposure report returns a human review plan without containment', async () => {
  const {default:fixture} = await import('../fixtures/synthetic-review.mjs');
  const review = reviewSecurityEvidence({...fixture, incidentSignal:'unverified_exposure_report'});
  assert.equal(review.incident.requiresIncidentOwner, true);
  assert.equal(review.incident.actionsExecuted, 0);
  assert.equal(review.reviewBoundary.networkRequests, 0);
  assert.ok(review.incident.recommendedActions.some(action => action.includes('unresolved')));
  assert.ok(review.recommendations.every(item => !item.action.applied));
});

test('agent returns a review plan while reporting zero execution effects', async () => {
  const {default:demo} = await import('../fixtures/synthetic-review.mjs');
  const result = reviewSecurityEvidence(demo);
  assert.equal(result.rankedFindings.length, 2);
  assert.equal(result.reviewBoundary.networkRequests, 0);
  assert.equal(result.reviewBoundary.commandsExecuted, 0);
  assert.equal(result.reviewBoundary.changesApplied, 0);
  assert.equal(result.incident.actionsExecuted, 0);
});
