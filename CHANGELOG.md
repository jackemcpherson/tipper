# Changelog

User-visible production changes.

## 4.1.1 - 2026-12-29

Maintenance release. Endpoints, stored tips, model output and cadence do not
change.

Update Effect to 4.2.1. Describe the Alchemy deployment in the README and
operations guide, which still sent readers to the retired one. Run the checks
once per change instead of twice.

## 4.1.0 - 2026-12-04

Restructure the Worker for 2027 without changing endpoints, stored tips, model
output or cadence. Validation moves from Zod to `effect/Schema`, so a failed
weekly-report attempt records a differently worded validation error. Deployment
now runs through Alchemy v2 GitOps.

Invalid `/tips` parameters return one 400 message. The scheduler no longer
writes the unread `tipper_status.reporting_at` column.

Default `/tips` round selection now skips unpublished rounds outside the
seven-day window and serves the latest published round instead of 503. Locked
captures remain readable through `/tips` after post-kickoff schedule or venue
updates, while invalidated unlocked projections still fail closed.

Snapshot reads aggregate multi-team prior PAV per player and include completed
matches whose local date is one day ahead of UTC. All UTC instant comparisons
now use numeric epoch or Julian-day order rather than text. `POST /admin/refresh`
streams and bounds request bodies before parsing. Squiggle identity sync clears
every affected match when a round contains duplicate pairings.

## 4.0.0 - 2026-10-04

Use explicit competition-season keys. AFLW 2022 requests require `2022-S6` or
`2022-S7`. The prior comes from the immediately previous competition season,
including season six before season seven. Ordinary years remain valid.

Reject active public repair markers and input revisions that change before
publication. Preserve issued captures and their recorded kickoff locks.
AFL-MCP expansion migrations must deploy before this reader. Apply the separate
season-key contract only after compatible readers deploy.

## Production Redesign

Replace the research CLI with one production Worker predictor, atomic captures,
per-match locks, stored-tip delivery and retained weekly scoring. Correct the
standard-normal probability calculation with a new model identity. Preserve
AFLM and AFLW predictions and existing direct database consumers.

This change requires the additive AFL-MCP schema and ingestion changes before
Worker activation. See [operations](docs/operations.md) for deployment and recovery.
Earlier release history remains at the [research revision](docs/research.md).
