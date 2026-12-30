# SWE-bench grading setup

RePlEx grades SWE-bench predictions with the official `swebench` harness rather than reimplementing per-repo test running. The harness is a **system requirement**, not an npm dependency. `lab/swebench/evaluate.ts` shells out to it.

## What you need

- Python 3.9 or newer with the `swebench` package (`pip install swebench`).
- Docker, running, with at least 120 GB free disk, 16 GB RAM and 8 CPUs.
- An `x86_64` machine, or an Apple Silicon Mac with Rosetta (`softwareupdate --install-rosetta`) and Rosetta turned on in Docker Desktop.

On Apple Silicon, the harness asks Docker Hub for arm64 images, but SWE-bench publishes only x86_64 ones, so every instance errors. `scripts/gate-a3.ts` pulls each image for `linux/amd64` before grading, and the tests then run under emulation. A gold check of 4 Verified instances on an M-series Mac (2026-12-30, swebench 5.0.2) took about 30 seconds an instance once the images were pulled, and our grades matched the harness's on all 4. Each image is about 4 GB.

Some instances depend on the network. `psf__requests-2317` calls the live httpbin.org and failed with its gold patch on SSL and rate-limit errors. Calibration drops instances like that.

RePlEx itself (Node, zero runtime deps) never imports `swebench`. Only the grading step touches it, and only through the command `evaluate` runs.

## How RePlEx calls it

`evaluate` builds the legacy module form by default.

```
python -m swebench.harness.run_evaluation \
  --dataset_name <name-or-local-path> \
  --predictions_path <preds.jsonl> \
  --run_id <run-id> \
  --max_workers <n>
```

The command is configurable (`EvaluateOptions.command`), so the v5 `swebench eval` CLI or the Modal path can be substituted without code changes. Tests stub it with a fake binary, so no test needs Docker or a model.

## Dataset snapshot

Ingestion (`lab/swebench/load.ts`) reads a JSONL export, not the HuggingFace parquet, so it stays dependency-free. Produce the snapshot once in the Python env the harness already needs.

```
python -c "from datasets import load_dataset; \
  [print(__import__('json').dumps(r)) for r in load_dataset('princeton-nlp/SWE-bench_Verified', split='test')]" \
  > verified.jsonl
```

## Where grades come from

The harness writes a per-instance `report.json` under its run log directory. `lab/swebench/report.ts` locates and parses it, scoring the fail-to-pass set and treating any pass-to-pass regression as a zero, which matches the harness's own "resolved" rule.

## Running the experiment

`scripts/gate-a3.ts` wires ingestion, prediction, grading and the A3 verdict, pre-registered in `docs/decisions/2026-12-11-pipeline-experiment-spec.md`. It needs the Python harness, Docker and credit. It runs on an x86 host or an Apple Silicon Mac (see above).

Calibrate first (baseline only, keep instances whose baseline pass rate sits in the 20 to 80 percent band):

```
node scripts/gate-a3.ts --calibrate --dataset verified.jsonl --out results/a3-calibration
```

Then the full run (billed to `LAB_ANTHROPIC_API_KEY`, which it refuses to run without unless you pass `--host-login` on purpose):

```
LAB_ANTHROPIC_API_KEY=... node scripts/gate-a3.ts \
  --dataset verified.jsonl --skill tips/<subject>/files --calibration results/a3-calibration --budget 40
```

Both steps write `fingerprint.json` with the model, the installed swebench version, a hash of the runner and grading code, and a hash of each instance's task, gold patch and tests. The full run stops before spending anything if its model, swebench version or code differs from the calibration's, or if any instance wasn't calibrated or has changed since. It also stops if `--out` already holds results from a different setup, so a rerun can't mix two setups in one folder. The run also records hashes of the skill and control files, for the report only. Calibration runs no tips, so those aren't compared.

Each stream runs four conditions: `baseline`, `skill`, `control-null` (no files, must land "none"), and `control-cheatsheet` (a per-instance `CHEATSHEET.md` holding the gold patch, must land "helps"). The gate passes only when both controls land and the skill's verdict is the same across runs A and B. `--analyze-only` rebuilds the report from an existing results directory.

The budget is split evenly across streams, which run in parallel, so a cap that hits leaves runs A and B the same size. Everything predicted is graded, even in a stream that hit its cap. An empty patch scores zero. A run the harness couldn't grade (no `report.json`, or `infra_failure`) is logged to `infra.jsonl` and left out of scoring, and if more than 10% of any condition's runs in A or B are lost that way, the report marks the result not valid. Before calibrating, do a one-instance dry run to confirm the harness accepts the local dataset path.
