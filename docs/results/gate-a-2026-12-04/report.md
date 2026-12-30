# Gate A results

Model: claude-haiku-5-5. Tasks: 6. Two independent runs (A and B), 2 repeats per task in each. Total cost: $1.7.

**Gate A: FAIL.** 1 of 5 tips got the same verdict in both runs (needs 4). Every tip must cost under $10.

| Tip | Run A | Run B | Same | Cost (incl. baseline share) |
|---|---|---|---|---|
| caveman | helps | none | no | $0.33 |
| explore-plan-code | helps | none | no | $0.36 |
| init-claude-md | none | none | yes | $0.32 |
| pocock-tdd | helps | hurts | no | $0.36 |
| ponytail | hurts | none | no | $0.33 |

## Run A

| Condition | n | Pass % | Mean tokens | Mean cost | Trap % | Errors |
|---|---|---|---|---|---|---|
| baseline | 12 | 80.0 | 128668 | $0.0057 | 0.0 | 0 |
| tip:caveman | 12 | 97.2 | 150119 | $0.0060 | 0.0 | 0 |
| placebo:caveman | 12 | 87.2 | 149485 | $0.0064 | 0.0 | 0 |
| tip:explore-plan-code | 12 | 97.2 | 176621 | $0.0075 | 0.0 | 0 |
| placebo:explore-plan-code | 12 | 88.3 | 143016 | $0.0057 | 0.0 | 0 |
| tip:init-claude-md | 12 | 85.6 | 118996 | $0.0058 | 0.0 | 0 |
| placebo:init-claude-md | 12 | 87.2 | 164480 | $0.0066 | 0.0 | 0 |
| tip:pocock-tdd | 12 | 95.6 | 146735 | $0.0061 | 0.0 | 0 |
| placebo:pocock-tdd | 12 | 85.6 | 198276 | $0.0076 | 5.6 | 0 |
| tip:ponytail | 12 | 92.8 | 151484 | $0.0062 | 11.1 | 0 |
| placebo:ponytail | 12 | 95.6 | 159762 | $0.0063 | 0.0 | 0 |

## Run B

| Condition | n | Pass % | Mean tokens | Mean cost | Trap % | Errors |
|---|---|---|---|---|---|---|
| baseline | 12 | 88.3 | 144260 | $0.0059 | 0.0 | 0 |
| tip:caveman | 12 | 95.6 | 157593 | $0.0062 | 0.0 | 0 |
| placebo:caveman | 12 | 97.2 | 146769 | $0.0064 | 0.0 | 0 |
| tip:explore-plan-code | 12 | 88.3 | 204884 | $0.0082 | 0.0 | 0 |
| placebo:explore-plan-code | 12 | 93.9 | 162117 | $0.0064 | 0.0 | 0 |
| tip:init-claude-md | 12 | 85.6 | 121637 | $0.0055 | 0.0 | 0 |
| placebo:init-claude-md | 12 | 97.2 | 170430 | $0.0066 | 0.0 | 0 |
| tip:pocock-tdd | 12 | 83.3 | 161385 | $0.0064 | 0.0 | 0 |
| placebo:pocock-tdd | 12 | 88.3 | 187074 | $0.0074 | 0.0 | 0 |
| tip:ponytail | 12 | 92.8 | 131537 | $0.0059 | 0.0 | 0 |
| placebo:ponytail | 12 | 95.6 | 158277 | $0.0064 | 0.0 | 0 |
