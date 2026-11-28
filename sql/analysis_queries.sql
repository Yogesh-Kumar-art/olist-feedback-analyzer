-- Q1. How are the reviews split by sentiment?
SELECT sentiment,
       COUNT(*) AS reviews,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct
FROM review_analysis
GROUP BY sentiment
ORDER BY reviews DESC;

-- Q2. What do unhappy customers complain about most?
SELECT primary_category,
       COUNT(*) AS negative_reviews,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_of_negative
FROM review_analysis
WHERE sentiment = 'negative'
GROUP BY primary_category
ORDER BY negative_reviews DESC;

-- Q3. Which product categories have the highest share of negative reviews?
-- (only categories with at least 5 reviews; with a 200-review sample, treat this as a rough hint)
SELECT product_category,
       COUNT(*) AS reviews,
       SUM(sentiment = 'negative') AS negative,
       ROUND(100.0 * SUM(sentiment = 'negative') / COUNT(*), 1) AS pct_negative
FROM review_analysis
GROUP BY product_category
HAVING COUNT(*) >= 5
ORDER BY pct_negative DESC;

-- Q4. Does negative sentiment rise or fall month by month?
WITH monthly AS (
    SELECT review_month,
           COUNT(*) AS reviews,
           SUM(sentiment = 'negative') AS negative,
           ROUND(100.0 * SUM(sentiment = 'negative') / COUNT(*), 1) AS pct_negative
    FROM review_analysis
    GROUP BY review_month
)
SELECT review_month, reviews, negative, pct_negative,
       ROUND(pct_negative - LAG(pct_negative) OVER (ORDER BY review_month), 1) AS change_vs_prev_month
FROM monthly
ORDER BY review_month;

-- Q5a. How do star ratings compare with the AI's sentiment?
SELECT review_score, sentiment, COUNT(*) AS reviews
FROM review_analysis
GROUP BY review_score, sentiment
ORDER BY review_score, sentiment;

-- Q5b. The surprising ones: high stars but a complaint, or low stars but praise
SELECT review_id, review_score, sentiment, key_issue, review_comment_message
FROM review_analysis
WHERE (review_score >= 4 AND sentiment = 'negative')
   OR (review_score <= 2 AND sentiment = 'positive');

-- Q6. Does the AI's "delivery_delay" label match what really happened?
SELECT CASE
         WHEN days_late IS NULL THEN 'no delivery date'
         WHEN days_late > 0 THEN 'delivered late'
         ELSE 'on time or early'
       END AS delivery_status,
       COUNT(*) AS reviews,
       SUM(primary_category = 'delivery_delay') AS labelled_delay,
       ROUND(100.0 * SUM(primary_category = 'delivery_delay') / COUNT(*), 1) AS pct_labelled_delay
FROM review_analysis
GROUP BY delivery_status;