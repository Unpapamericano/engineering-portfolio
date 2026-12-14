import {reviewSecurityEvidence} from './src/agent.mjs';

const review = reviewSecurityEvidence({
  entryNode:'public-entry',
  criticalAssetNode:'restricted-tool',
  trustEdges:[
    {from:'public-entry',to:'web-app',hardeningCost:2},
    {from:'web-app',to:'agent',hardeningCost:4},
    {from:'agent',to:'restricted-tool',hardeningCost:7},
    {from:'web-app',to:'read-only-report',hardeningCost:3},
    {from:'read-only-report',to:'restricted-tool',hardeningCost:3}
  ],
  findings:[
    {id:'F-AUTH-01',assetId:'agent-api',area:'authorization',impact:5,exposure:4,exploitability:3,evidenceStatus:'verified',evidenceRefs:['EV-101']},
    {id:'F-DEP-02',assetId:'worker',area:'dependency',impact:3,exposure:2,exploitability:2,evidenceStatus:'candidate',evidenceRefs:['EV-102']}
  ],
  threatScenarios:['prompt-injection','credential-misuse','dependency-compromise'],
  controls:[
    {id:'C-TOOL-ALLOWLIST',authorized:true,cost:4,coverage:{'prompt-injection':6,'credential-misuse':5,'dependency-compromise':1}},
    {id:'C-LOCKFILE-REVIEW',authorized:true,cost:3,coverage:{'prompt-injection':1,'credential-misuse':1,'dependency-compromise':6}},
    {id:'C-AUTO-REMEDIATION',authorized:false,cost:1,coverage:{'prompt-injection':8,'credential-misuse':8,'dependency-compromise':8}}
  ],
  budget:7,
  incidentSignal:'agent_tool_misuse'
});

process.stdout.write(JSON.stringify(review, null, 2) + '\n');
