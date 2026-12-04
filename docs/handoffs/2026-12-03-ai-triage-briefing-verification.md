# AI triage Briefing verification

Daniel requested a specific staff suggestion, a paid 30-case evaluation of the current prompt, spam coverage, outage fallback and a monthly cost report. The [original Briefing](../sources/2026-12-01/brief.txt#L77) asks for these capabilities and a sample of at least 30 cases. Its requirements specify no accuracy threshold. The [PRD](../INTEX_Team_1-06_PRD.html) proposes 80% for type and pillar as a team hypothesis.

## Named staff suggestion

**Implementation for review.** The inquiry detail recommends an active Admin or Editor. It keeps the current owner if they remain eligible. Otherwise it selects the eligible person with the fewest open, unarchived inquiries, using staff ID to break ties. Closed and archived inquiries receive no new suggestion. The AI category still determines the queue label. The named recommendation uses the private staff directory and workload in the app, so neither goes to OpenRouter. Staff assign or change the owner through the existing confirmation and audit trail. Existing role and record-access rules apply. No migration or new permission is required.

## Paid evaluation

**Verified result.** The deployed `srca-private-signals-v3` prompt ran 30 times through OpenRouter, with every response reporting Google and `anthropic/claude-haiku-5.5`. The evaluator used the production adapter and approved application key directly. Only the allowlisted projection was transmitted. It used 30 realistic, synthetic inquiries with predefined expectations, including structured form choices, optional details and three spam cases. No production inquiries, CRM test records or test emails were involved. The [result](../verification/ai-private-signals-v3-2026-12-03.json) includes the checked source and fixture hashes, projected inputs, actual labels, rationale and per-call costs. The expected labels represent test judgments and have not been independently reviewed by client staff.

| Measure | Result |
| --- | ---: |
| Valid structured responses | 30/30 |
| All scored fields match | 12/30 (40%) |
| Inquiry type | 23/30 (76.7%) |
| Pillar | 28/30 (93.3%) |
| Likely value | 15/30 (50%) |
| Spam flag | 30/30 (100%) |
| Suggested queue | 25/30 (83.3%) |

Type matched 5/5 each for donors, funders and volunteers, 3/5 for university, 2/5 for business, and 3/5 for other. Two mislabeled Other examples were spam with false declared categories. All three spam inquiries were flagged and none of the 27 legitimate cases was flagged. Likely value frequently came back Unknown where the frozen rubric expected Medium. A positive result on three examples says little about adversarial coverage. Named-owner behavior is deterministic and is tested through the inquiry endpoint and UI. The 30 calls score the routing category and queue. They cannot measure real staff overrides. If a staff member applied the frozen labels, 18 of the 30 samples would need at least one correction. That is a sample-based estimate and there were no actual staff edits in this benchmark. The prior v1 benchmark scored four fields with different inputs, so do not use it for a direct trend comparison.

## Cost and fallback

**Verified cost.** The 30 calls reported USD 0.006433 in total, or USD 0.0002144 per triage on average. At that mean, 100 triages cost about USD 0.021 per month and 300 triages cost about USD 0.064 per month. The app's monthly 300-attempt cap is shared with reply and donor drafts and retries. These scenarios use triage requests only. The app key's OpenRouter usage endpoint reported USD 0.0069165 month-to-date before and USD 0.0105169 immediately after the run. This key-wide snapshot may include other workflows and billing updates may lag. It does not reconcile to the sum of the 30 individual responses. Infrastructure, email and external fees are outside these figures. [OpenRouter usage API](https://openrouter.ai/docs/api/api-reference/api-keys/get-current-key).

**Outage exercise.** The disposable PostgreSQL integration suite injects HTTP 503 at the provider boundary. It checks bounded retries, continued access to the original inquiry, manual triage creation and a persisted correction with zero further inference. It also exercises recovery after a temporary failure and a staff template when reply drafting fails. No outage was induced in AWS.

**Next ownership.** Daniel and the team should calibrate Medium versus Unknown against the staff review rubric and review university/business inputs before changing the prompt. Use an independent labeled set for acceptance after tuning. Review and deploy the named-owner change through the existing PR and AWS gates, then verify it in the hosted staff workspace.
