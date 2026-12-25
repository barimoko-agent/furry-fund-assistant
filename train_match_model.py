"""Donor-pet match model: logistic regression trained on SYNTHETIC
interaction data. The generative rule is stated below; this validates
the pipeline, not real donor behaviour. A pilot would retrain on real,
consented shelter data. No starter-dataset (CC BY-NC) data is used.

Features (donor preference x pet attribute interactions):
  type_match      donor preferred type == pet type
  energy_match    donor preferred energy == pet energy (calm/active)
  age_fit         1 - |preferred_age_months - pet_age| / 48 (clipped 0..1)
  budget_fit      1 if pet monthly care cost <= donor monthly budget else
                  budget/cost
  vaccinated      pet vaccinated (0/1)
  sterilised      pet sterilised (0/1)
Generative rule for synthetic labels (stated, with noise):
  logit = -2.2 + 1.6*type_match + 1.1*energy_match + 1.3*age_fit
          + 0.9*budget_fit + 0.4*vaccinated + 0.3*sterilised + N(0, 0.7)
  label ~ Bernoulli(sigmoid(logit))
"""
import json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, accuracy_score, log_loss
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(42)
N = 4000
type_match = rng.integers(0, 2, N)
energy_match = rng.integers(0, 2, N)
age_fit = np.clip(1 - np.abs(rng.normal(18, 12, N) - rng.normal(18, 14, N)) / 48, 0, 1)
budget = rng.choice([20, 30, 50, 80], N)
cost = rng.choice([25, 40, 60], N)
budget_fit = np.where(cost <= budget, 1.0, budget / cost)
vaccinated = rng.integers(0, 2, N)
sterilised = rng.integers(0, 2, N)
X = np.column_stack([type_match, energy_match, age_fit, budget_fit, vaccinated, sterilised])
logit = (-2.2 + 1.6*type_match + 1.1*energy_match + 1.3*age_fit
         + 0.9*budget_fit + 0.4*vaccinated + 0.3*sterilised + rng.normal(0, 0.7, N))
y = (rng.random(N) < 1/(1+np.exp(-logit))).astype(int)

Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25, random_state=42)
clf = LogisticRegression(max_iter=1000).fit(Xtr, ytr)
p = clf.predict_proba(Xte)[:, 1]
metrics = {
    "n_train": int(len(ytr)), "n_test": int(len(yte)),
    "positive_rate": round(float(y.mean()), 4),
    "holdout_auc": round(float(roc_auc_score(yte, p)), 4),
    "holdout_accuracy": round(float(accuracy_score(yte, p > 0.5)), 4),
    "holdout_logloss": round(float(log_loss(yte, p)), 4),
    "baseline_accuracy": round(float(max(yte.mean(), 1-yte.mean())), 4),
}
weights = [round(float(w), 4) for w in clf.coef_[0]]
intercept = round(float(clf.intercept_[0]), 4)
print(json.dumps({"metrics": metrics, "intercept": intercept, "weights": weights}, indent=1))
print("feature order: type_match energy_match age_fit budget_fit vaccinated sterilised")
with open("match_model.json", "w") as f:
    json.dump({"intercept": intercept, "weights": weights, "metrics": metrics,
               "training_data": "synthetic, generative rule in train_match_model.py",
               "seed": 42}, f, indent=1)
