import pandas as pd
from sklearn.metrics import accuracy_score, classification_report

df = pd.read_csv("data/output/validation_20_results.csv")

print("Sentiment accuracy:",
      round(accuracy_score(
          df["gold_sentiment"], df["sentiment"]) * 100, 1), "%")

print("Category accuracy:",
      round(accuracy_score(
          df["gold_category"], df["primary_category"]) * 100, 1), "%")

print("\nCategory report:")
print(classification_report(
    df["gold_category"],
    df["primary_category"],
    zero_division=0
))