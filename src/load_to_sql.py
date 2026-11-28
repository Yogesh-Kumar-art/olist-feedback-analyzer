import sqlite3

import pandas as pd

df = pd.read_csv("data/output/all_1000_results.csv")

# 1. Drop rows where the AI failed
df = df[df["sentiment"] != "error"].copy()

# 2. Turn the date columns into real dates
date_cols = [
    "review_creation_date",
    "order_delivered_customer_date",
    "order_estimated_delivery_date",
]
for col in date_cols:
    df[col] = pd.to_datetime(df[col], errors="coerce")

# 3. Helper columns
df["review_month"] = df["review_creation_date"].dt.strftime("%Y-%m")
df["days_late"] = (
    df["order_delivered_customer_date"] - df["order_estimated_delivery_date"]
).dt.days

# 4. SQLite keeps dates as text, so write them as YYYY-MM-DD
for col in date_cols:
    df[col] = df[col].dt.strftime("%Y-%m-%d")

# 5. Store needs_followup as 1 (true) or 0 (false)
df["needs_followup"] = df["needs_followup"].astype(str).str.lower().eq("true").astype(int)

# 6. Keep only the useful columns
keep = [
    "review_id", "order_id", "review_score", "review_comment_message",
    "review_creation_date", "review_month", "product_category",
    "sentiment", "primary_category", "key_issue", "needs_followup",
    "order_delivered_customer_date", "order_estimated_delivery_date", "days_late",
]
df = df[keep]

# 7. Save to SQLite, and also to CSV for Power BI
con = sqlite3.connect("data/output/olist_reviews.db")
df.to_sql("review_analysis", con, if_exists="replace", index=False)
con.close()
df.to_csv("data/output/review_analysis_for_powerbi.csv", index=False, encoding="utf-8-sig")

print("Rows loaded:", len(df))
print(df[["sentiment", "primary_category"]].value_counts().head(10))