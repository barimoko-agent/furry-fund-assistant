"""Budget-deployment cost model. All inputs are stated assumptions;
prices are conservative public list-price approximations for static
hosting egress and small-model API generation, used only to convert
free-tier usage into a paid-equivalent monthly cost."""
PAGE_BYTES = 13923      # measured index.html size
EGRESS_USD_PER_GB = 0.15
# Optional LLM enhancement path (not used in the demo): small model,
# ~600 input + 300 output tokens per story.
LLM_USD_PER_1K_IN, LLM_USD_PER_1K_OUT = 0.00015, 0.0006

def monthly(visits, stories, llm=False):
    egress_gb = visits * PAGE_BYTES / 1e9
    host = egress_gb * EGRESS_USD_PER_GB
    gen = stories * (0.6 * LLM_USD_PER_1K_IN + 0.3 * LLM_USD_PER_1K_OUT) if llm else 0.0
    return host, gen, host + gen

for label, visits, stories in [("base: 100 donors, 1,000 stories", 5_000, 1_000),
                               ("10x: 1,000 donors, 10,000 stories", 50_000, 10_000),
                               ("100x: 10,000 donors, 100,000 stories", 500_000, 100_000)]:
    for llm in (False, True):
        h, g, t = monthly(visits, stories, llm)
        print(f"{label} llm={llm}: hosting ${h:.2f} generation ${g:.2f} total ${t:.2f}/month "
              f"({'UNDER' if t < 50 else 'OVER'} $50 budget)")
