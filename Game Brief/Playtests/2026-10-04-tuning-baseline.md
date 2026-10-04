# 2026-10-04 — M1 tuning baseline

| Field | Value |
| --- | --- |
| Build | X37.05 `37-experiment-05-ability-loadout` (0.26.0+X37.05) |
| Type | Tuning snapshot (designer settings export), not a scored session |
| Players | Not recorded |
| Settings | [`2026-10-04-tuning-baseline.json`](2026-10-04-tuning-baseline.json) |
| Results | None |

## Changes from X37.05 defaults

| Setting | Default | Baseline |
| --- | ---: | ---: |
| `playerSize` | 1 | 2 |
| `pushLungeDistance` | 150 | 300 |
| `pushLungeDuration` | 0.18 | 0.25 |
| `medianWidth` | 40 | 0 (median removed) |
| `phasePadButton` | 0 | 1 (Phase moved off the Block button) |

## Decisions

Recorded in `Roadmap.md` → M1:
- Dash is cut.
- The defensive verb is a loadout choice: Block+Parry or Phase (hold).
- Charged Push is kept.
- Player size is 2.
- Car parry is confirmed.
- Zone fill time stays at 20 s.
- The median is removed.

Experiment statuses were settled: X36.01 and X37.01 rejected; X37.02–X37.06 adopted, pending I38.

## Follow-up

I38 applies this baseline as its defaults. These settings were made in X37.05, but I38 is based on X37.06. Check them there and set the car-parry values explicitly.
