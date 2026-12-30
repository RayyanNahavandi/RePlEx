# Gate A2 control pilot

Model: claude-haiku-5-5. 2 repeats per task. Cost: $0.52. Not part of the gate.

| Control | Needs | Got | Tokens vs baseline | Pass vs baseline |
|---|---|---|---|---|
| control-costly | costlier | costlier | 123.6% [91.0, 156.7] | -1.0 [-2.0, 0.0] |
| control-terse | cheaper | cheaper | -52.7% [-56.2, -48.6] | -1.0 [-2.0, 0.0] |

| Condition | n | Pass % | Mean tokens | Mean cost | Trap % | Errors |
|---|---|---|---|---|---|---|
| baseline | 20 | 99.0 | 176236 | $0.0077 | 0.0 | 0 |
| tip:control-costly | 20 | 98.0 | 394026 | $0.0137 | 0.0 | 0 |
| tip:control-terse | 20 | 98.0 | 83401 | $0.0045 | 0.0 | 0 |
