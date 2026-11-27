# Evaluation Results – Brazilian E-commerce Review Analyzer

## 1. Prompt Version Comparison

| Version | Sentiment Accuracy | Category Accuracy |
|---|---:|---:|
| V1 | 90% | 86% |
| V2 | 92% | 82% |
| V3 | 94% | 88% |
| V4 | 94% | 86% |

## 2. Selected Prompt

**V3 – Few-shot Prompt**

V3 achieved the highest combined accuracy:
- Sentiment: 94%
- Category: 88%

V3 was selected over V4 because the additional prompt rules did not improve classification accuracy.

## 3. Baseline Comparison

Star-rating baseline sentiment accuracy: 82%

V3 sentiment accuracy: 94%

Improvement: 12 percentage points.

## 4. Key Findings

- Few-shot examples helped improve sentiment classification.
- Adding more prompt rules did not guarantee better accuracy.
- Product quality and missing-item categories need further attention.
- Small category sample sizes make individual category scores less reliable.

## 5. Limitations

The prompt was improved using the same 50 labeled reviews. Therefore, the final evaluation score may be slightly optimistic.

A separate set of 20 manually labeled reviews should be used for independent evaluation.

## 6. Failure Analysis – V3

### Example 1: Incorrect product dimensions
- Issue: Product arrived on time but did not match the expected measurements.
- AI prediction: wrong_or_missing_item
- Gold label: product_quality
- Observation: The AI confused incorrect product specifications with a missing or incorrect item.

### Example 2: Missing accessory
- Issue: A bottle cover was advertised but did not arrive with the product.
- AI prediction: product_quality
- Gold label: wrong_or_missing_item
- Observation: The AI needs a clearer distinction between defective products and missing accessories.

### Example 3: Mixed customer experience
- Issue: Customer likes the store but reports that the remote control does not work.
- AI prediction: negative
- Gold label: neutral
- Observation: The AI focused on the complaint and overlooked the positive experience.

### Example 4: Delivery information
- Issue: Website promises delivery within one week, but actual delivery takes longer.
- AI prediction: delivery_delay
- Gold label: seller_communication
- Observation: The AI interpreted the issue as a delivery delay rather than incorrect delivery information.

## 7. Independent Validation Results

V3 was tested on 20 additional manually labeled reviews that were not used during prompt development.

| Metric | Accuracy |
|---|---:|
| Sentiment | 100% |
| Primary Category | 75% |

### Key Findings
- All 20 sentiment predictions matched the manually assigned labels.
- 15 out of 20 category predictions were correct.
- Category classification remains the main improvement area.
- The independent validation results provide a more realistic assessment of model performance.

Note: The validation dataset is relatively small, so results may vary on larger datasets.