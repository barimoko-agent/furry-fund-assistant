# Monthly running-cost model (Budget Deployment evidence)

Measured: index.html = 13,923 bytes. Generation is on-device template
rendering: marginal cost per story $0, tokens 0.
Assumptions (stated, conservative): static egress $0.15/GB paid-equivalent;
optional small-model LLM path 600 in / 300 out tokens per story at
$0.00015 / $0.0006 per 1K tokens. Reference: GPT-4o-mini-class list
pricing ($0.15 / $0.60 per 1M input/output tokens, provider list price
as of 2026-12), used for conversion only — the demo itself uses no
paid API and no LLM.

Output of `python3 cost_model.py` (2026-12-24):
- base 100 donors / 1,000 stories: template $0.01/mo, with LLM $0.28/mo
- 10x 1,000 donors / 10,000 stories: template $0.10/mo, with LLM $2.80/mo
- 100x 10,000 donors / 100,000 stories: template $1.04/mo, with LLM $28.04/mo

All scenarios are under the $50/month budget-deployment threshold,
including the 100x sensitivity with paid LLM generation. On free static
hosting tiers the actual cash cost is $0/month at base and 10x scale.
Maintenance: static page, no server patching; content/template updates
are file edits. Estimated maintainer time under 1 hour/month.
