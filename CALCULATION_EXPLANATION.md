# Roadmap Timeline Calculation Explanation

## Overview
This document explains the mathematical calculations used to compute the total timeline for the Payroll Agentic Platform roadmap, comparing scenarios with and without AI tooling.

## Calculation Method

### Step-by-Step Timeline Values

**Without AI Tooling:**
1. Define Product Boundary & Risk Posture: 2 weeks
2. Split Architecture: Data Plane vs Control Plane: 2 weeks
3. Build Canonical Payroll Data Model: 3 weeks
4. Build Ingestion + Normalization Connectors: 4 weeks
5. Implement Run Snapshot: 2 weeks
6. Build Orchestration Engine: 4 weeks
7. Build "Controls as Code" Library: 6 weeks
8. Build Exception System: 3 weeks
9. Add Risk Scoring: 2 weeks
10. Define Tool Contract Layer: 3 weeks
11. Build Agents as Bounded Workers: 6 weeks
12. Guardrails Around Tool Use: 3 weeks
13. Build Evaluation Infrastructure: 4 weeks
14. Sandbox Tool Execution: 2 weeks
15. Implement Observability + Audit: 3 weeks
16. Roll Out in Safe Increments: 8 weeks

**With AI Tooling (6-person team):**
1. Define Product Boundary & Risk Posture: 1 week
2. Split Architecture: Data Plane vs Control Plane: 1 week
3. Build Canonical Payroll Data Model: 2 weeks
4. Build Ingestion + Normalization Connectors: 2.5 weeks
5. Implement Run Snapshot: 1.5 weeks
6. Build Orchestration Engine: 2.5 weeks
7. Build "Controls as Code" Library: 3 weeks
8. Build Exception System: 2 weeks
9. Add Risk Scoring: 1 week
10. Define Tool Contract Layer: 2 weeks
11. Build Agents as Bounded Workers: 4 weeks
12. Guardrails Around Tool Use: 2 weeks
13. Build Evaluation Infrastructure: 2.5 weeks
14. Sandbox Tool Execution: 1 week
15. Implement Observability + Audit: 2 weeks
16. Roll Out in Safe Increments: 5 weeks

## Total Calculations

### Without AI Tooling
```
Sum = 2 + 2 + 3 + 4 + 2 + 4 + 6 + 3 + 2 + 3 + 6 + 3 + 4 + 2 + 3 + 8
    = 57 weeks
```

### With AI Tooling
```
Sum = 1 + 1 + 2 + 2.5 + 1.5 + 2.5 + 3 + 2 + 1 + 2 + 4 + 2 + 2.5 + 1 + 2 + 5
    = 35 weeks
```

## Time Savings Calculation

### Weeks Saved
```
Time Saved = Without AI - With AI
           = 57 - 35
           = 22 weeks
```

### Percentage Improvement
```
Percent Faster = (Time Saved / Without AI) × 100
               = (22 / 57) × 100
               = 38.596...%
               ≈ 39% (rounded)
```

## Month Conversion

The conversion from weeks to months assumes **4 weeks per month** (a standard approximation):

### Without AI
```
Months = 57 weeks ÷ 4 weeks/month
       = 14.25 months
       ≈ 14 months (rounded)
```

### With AI
```
Months = 35 weeks ÷ 4 weeks/month
       = 8.75 months
       ≈ 9 months (rounded)
```

## Phase Breakdown

### Foundation Phase (Steps 1-2)
- Without AI: 4 weeks (2 + 2)
- With AI: 2 weeks (1 + 1)
- Savings: 2 weeks (50% faster)

### Data Layer Phase (Steps 3-5)
- Without AI: 9 weeks (3 + 4 + 2)
- With AI: 6 weeks (2 + 2.5 + 1.5)
- Savings: 3 weeks (33.3% faster)

### Orchestration Phase (Step 6)
- Without AI: 4 weeks
- With AI: 2.5 weeks
- Savings: 1.5 weeks (37.5% faster)

### Controls Phase (Steps 7-9)
- Without AI: 11 weeks (6 + 3 + 2)
- With AI: 6 weeks (3 + 2 + 1)
- Savings: 5 weeks (45.5% faster)

### Agents Phase (Steps 10-11)
- Without AI: 9 weeks (3 + 6)
- With AI: 6 weeks (2 + 4)
- Savings: 3 weeks (33.3% faster)

### Safety & Governance Phase (Steps 12-15)
- Without AI: 12 weeks (3 + 4 + 2 + 3)
- With AI: 7.5 weeks (2 + 2.5 + 1 + 2)
- Savings: 4.5 weeks (37.5% faster)

### Rollout Phase (Step 16)
- Without AI: 8 weeks
- With AI: 5 weeks
- Savings: 3 weeks (37.5% faster)

## Code Implementation

The calculations are performed in `components/roadmap/roadmap-client.tsx`:

```typescript
// Parse timeline strings (e.g., "2 weeks", "1.5 weeks") to numeric values
const parseWeeks = (timelineStr: string): number => {
  return Number.parseFloat(timelineStr) // Stops at first non-numeric character
}

// Calculate totals
const totalTimelineWithoutAI = roadmapData.reduce((acc, step) => {
  return acc + parseWeeks(step.timeline.withoutAI)
}, 0) // Result: 57

const totalTimelineWithAI = roadmapData.reduce((acc, step) => {
  return acc + parseWeeks(step.timeline.withAI)
}, 0) // Result: 35

// Calculate percentage
const percentFaster = Math.round(
  ((totalTimelineWithoutAI - totalTimelineWithAI) / totalTimelineWithoutAI) * 100
) // Result: 39%
```

## Verification

All calculations have been verified and are accurate:
- ✅ Total Without AI: 57 weeks
- ✅ Total With AI: 35 weeks  
- ✅ Time Saved: 22 weeks
- ✅ Percent Faster: 39% (rounded from 38.6%)
- ✅ Months Without AI: ~14 months
- ✅ Months With AI: ~9 months

## Notes

1. **Parsing Logic**: `parseFloat()` correctly extracts numeric values from strings like "2.5 weeks" by stopping at the first non-numeric character.

2. **Rounding**: The percentage is rounded to the nearest whole number (39%) for display purposes.

3. **Month Approximation**: The 4-weeks-per-month conversion is a standard approximation. Actual calendar months vary between 28-31 days.

4. **Decimal Values**: Some steps have half-week increments (e.g., 2.5 weeks) which are preserved in calculations using `parseFloat()`.

