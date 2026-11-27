import pandas as pd
from sklearn.metrics import accuracy_score, classification_report

VERSIONS = {
    "v1": "data/output/gold_v1.csv",
    "v2": "data/output/gold_v2.csv",
    "v3": "data/output/gold_v3.csv",
    "v4": "data/output/gold_v4.csv",
}
BEST = "v3"   # change this if another version wins

rows = []
for name, path in VERSIONS.items():
    df = pd.read_csv(path)
    sentiment_acc = accuracy_score(df["gold_sentiment"], df["sentiment"])
    category_acc = accuracy_score(df["gold_category"], df["primary_category"])
    errors = (df["sentiment"] == "error").sum()
    rows.append({
        "version": name,
        "sentiment_accuracy_%": round(sentiment_acc * 100, 1),
        "category_accuracy_%": round(category_acc * 100, 1),
        "error_rows": errors,
    })

    # Save every review the AI got wrong, so you can study the mistakes
    wrong = df[(df["gold_sentiment"] != df["sentiment"])
               | (df["gold_category"] != df["primary_category"])]
    wrong.to_csv(f"docs/failures_{name}.csv", index=False)

summary = pd.DataFrame(rows)
print(summary.to_string(index=False))
summary.to_csv("docs/accuracy_summary.csv", index=False)

# A simple baseline: guess sentiment from the star rating alone
base = pd.read_csv(VERSIONS[BEST])
star_guess = base["review_score"].map(lambda s: "negative" if s <= 2 else ("neutral" if s == 3 else "positive"))
print("\nStar-rating baseline, sentiment accuracy:",
      round(accuracy_score(base["gold_sentiment"], star_guess) * 100, 1), "%")

# Detail for the best version
print("\nCategory report for", BEST)
print(classification_report(base["gold_category"], base["primary_category"], zero_division=0))
print(pd.crosstab(base["gold_category"], base["primary_category"]))