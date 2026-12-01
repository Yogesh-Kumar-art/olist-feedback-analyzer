## Model Evaluation Results

### Prompt Version Comparison

| Prompt Version | Sentiment Accuracy | Category Accuracy |
|---|---:|---:|
| V1 | 90% | 86% |
| V2 | 92% | 82% |
| V3 | 94% | 88% |
| V4 | 94% | 86% |

### Independent Validation

V3 was tested on 20 additional manually labeled reviews.

- Sentiment accuracy: 100%
- Category accuracy: 75%

### Final Classification

- Selected prompt: V3 Few-shot
- Total reviews processed: 200
- Failed rows: 0
- Output: `data/output/all_1000_results.csv`

### Key Learnings

- Few-shot prompting improved classification performance.
- More prompt rules did not necessarily improve accuracy.
- Sentiment classification performed better than category classification.
- Independent validation revealed opportunities for further category improvements.

Note: The initial 50-review evaluation was used during prompt development, so its accuracy may be optimistic. Independent validation used a separate set of 20 reviews.

## Dashboard Preview

### 1. Business Performance Overview
![Overview](docs/screenshots/page1_overview.png)

### 2. Complaint Drivers
![Complaint Drivers](docs/screenshots/page2_drivers.png)

### 3. Can We Trust the AI?
![AI Evaluation](docs/screenshots/page3_trust.png)


