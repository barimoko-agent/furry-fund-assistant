# Furry Fund Assistant — prototype

Single static page (`index.html`, 13,923 bytes). No server, no database,
no paid API, no personal data. Hand-written synthetic pet profiles only; the starter dataset (Subject to
Competition Rules, non-commercial scope) is not embedded in this demo;
real-data validation runs in the Kaggle Notebook only. Development was assisted by an AI agent; the
system itself is deterministic template code with no LLM.

## Run it (third-party check)
Open `index.html` in any browser, or serve the folder:
`python3 -m http.server 8000` then visit http://localhost:8000
Steps: pick a pet -> choose English/Bahasa Malaysia -> Generate story
(token check result is shown) -> choose giving frequency -> enter
amount -> confirm pledge (demo only, no payment, no data collected)
-> Show impact update.

## Tests
`node test_prototype.js

Tests cover story generation in both languages, token checks, the
onboarding handlers, add-pet with unknown fields shown as "not
provided" (never invented), neutral 0.5 ranking for unknown
energy/vaccinated/sterilized/care cost, and match ranking direction.` — story generation for 4 synthetic pets x
2 languages, token presence (name/age/breed/state), template-generated labelling,
empty-amount guard, onboarding dialogue markup, dog/cat litter wording.
ALL PASS, 17 checks (2026-12-24).
`python3 cost_model.py` — monthly cost scenarios, see COST.md.

## Honest limits
- Template generation, not an LLM: stories only restate profile facts.
  An optional small-model enhancement path is costed in COST.md but not
  wired in; it would need licence-checked models and disclosure.
- Bahasa Malaysia templates are simple and were not reviewed by a
  native speaker. No Malaysian shelter connection is claimed.
- Donor figures are synthetic demo values, labelled as such.
