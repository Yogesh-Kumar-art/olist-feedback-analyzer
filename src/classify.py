import json
import os
import sys
import time

import pandas as pd
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()   # reads your API key from the .env file
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])   # connects to Gemini

# Copy a current free Flash or Flash-Lite model name from Google AI Studio
MODEL = "gemini-3.5-flash-lite"

VALID_SENTIMENTS = {"positive", "neutral", "negative"}
VALID_CATEGORIES = {
    "delivery_delay", "product_quality", "wrong_or_missing_item",
    "damaged_in_transit", "seller_communication", "customer_service",
    "refund_or_return", "price_value", "positive_experience", "other",
}


def classify_review(system_prompt, review_text, max_tries=4):
    """Send one review to Gemini and return its answer as a dictionary."""
    for attempt in range(max_tries):
        try:
            response = client.models.generate_content(
                model=MODEL,
                contents=f"Review: {review_text}",
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=0,
                    response_mime_type="application/json",
                ),
            )
            result = json.loads(response.text)
            if isinstance(result, list):   # sometimes the answer comes inside a list
                result = result[0]

            # Accept the answer only if it uses your allowed labels
            if (result["sentiment"] in VALID_SENTIMENTS
                    and result["primary_category"] in VALID_CATEGORIES):
                return result
        except Exception as error:
            print("  problem:", error)
            time.sleep(5 * 2 ** attempt)   # wait 5s, 10s, 20s, then 40s before retrying

    # If all tries fail, mark the row as an error instead of crashing
    return {"sentiment": "error", "primary_category": "error",
            "key_issue": "", "needs_followup": None}


def main():
    prompt_file = sys.argv[1]    # which prompt to use
    input_csv = sys.argv[2]      # which reviews to classify
    output_csv = sys.argv[3]     # where to save the results
    limit = int(sys.argv[4]) if len(sys.argv) > 4 else None   # optional: test on a few rows

    with open(prompt_file, encoding="utf-8") as f:
        system_prompt = f.read()

    df = pd.read_csv(input_csv)
    if limit:
        df = df.head(limit)

    results = []
    for i, review in enumerate(df["review_comment_message"]):
        results.append(classify_review(system_prompt, str(review)))
        time.sleep(4)   # stays under about 15 requests per minute (free tier)
        if (i + 1) % 25 == 0:
            print(f"Done {i + 1} of {len(df)}")

    out = pd.concat([df.reset_index(drop=True), pd.DataFrame(results)], axis=1)
    out.to_csv(output_csv, index=False)
    failed = (out["sentiment"] == "error").sum()
    print(f"Saved {output_csv} | failed rows: {failed}")


if __name__ == "__main__":
    main()