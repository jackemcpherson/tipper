# Operations

How Tipper publishes, deploys, reports and recovers.

## Publication and Locks

The scheduler runs every five minutes. First publication starts when a fixture
enters the seven-day window. Refresh daily more than 24 hours before kickoff,
hourly inside 24 hours, and every five minutes inside 90 minutes. A refresh
covers
the complete currently eligible set for its competition, season and round.

A run receives an ordered ID before reading inputs. Seven native D1 statements
read the bounded snapshot in one transaction, at one input revision. The read
rejects an active public repair.

Captures, compatibility projections and
checked finalisation commit in one transaction. Finalisation checks the input
revision, coverage, fixture identity, UTC kickoff, current and previous locks,
projection links and newer committed runs. Failure rolls back the whole batch.
After an ambiguous response, read the original run record before retrying.

The latest committed capture owns a match's recorded deadline. A reschedule can
move that deadline while it remains in the future. Once it passes, automatic and
manual refreshes cannot reopen it. Fixture corrections invalidate the current
projection atomically. Historical captures remain.

A missing locked tip stays missing. Health reports current operational gaps.
Retained reports expose historical misses.
There is no force-unlock or historical prediction endpoint.

Admission before the database deadline is the guarantee. It does not establish
that Squiggle fetched a tip or that an upstream correction already reached D1.

## Deployment

Merging to `main` deploys. `.github/workflows/gitops.yml` runs the checks, builds
the bundle with its full source revision, applies `alchemy.run.ts` to the `prod`
stage and reads `/health`. A pull request runs the same checks and plans the
stack without applying it.

- AFL-MCP owns the schema. Merge and deploy its migration before a Tipper change
  that reads it.
- The `ADMIN_TOKEN` secret lives on the Worker. The stack inherits it, so a deploy
  never needs its value.
- `/health` reports the state of the tips, not of the deploy. If the last step
  fails, read the per-match diagnostics before suspecting the new version.
- Never recover by restoring the legacy writer.

The [first production deployment](rollout-2026-09-06.md) is a record of that day,
when cloudflare-infra still promoted a pinned artefact. Squiggle's ingestion
agreement and an end-to-end acceptance test remain open before the competition
launch. Contact and submission need separate authorisation.

Tests carry a copy of the upstream migration strictly as a fixture. They do not
make Tipper a migration owner. Keep that fixture equal to AFL-MCP's migration.

`alchemy.run.ts` sets no Worker CPU limit, so the account default applies.
Snapshot bounds fail closed instead of truncating.

## Manual Refresh

Send `Authorization: Bearer <ADMIN_TOKEN>` and a JSON object to
`POST /admin/refresh`:

```json
{"competition":"AFLM","season":2027,"round":1}
```

The endpoint accepts only those three fields.

Use an explicit season key for
AFLW 2022, either `2022-S6` or `2022-S7`. Ordinary years remain valid. It uses
the same publisher and
locks as the scheduler. Configure secrets outside source control. Exporting tips
means downloading `/tips`. It never runs another prediction implementation.

## Monitoring

Health checks individual expected fixtures, capture/projection consistency,
freshness, known deadlines and scheduler heartbeat. AFLM feed identities are a
separate input diagnostic. Reporting staleness does not fail deployment health.

After Monday 22:00 UTC, score issued captures at their recorded locks. Retain
the
actual outcomes and observed Squiggle field with every report. Failed collection
attempts remain available. Retry hourly and keep the previous successful report.

A retry that finds nothing new moves the observation time of the previous report.
It stores another report only when the evidence, score or status changes.

A reporting period with no expected prospective matches is a valid empty report.
It has zero coverage, null performance metrics and no ranking. Reports start at
the first Monday 22:00 UTC after activation. They are never backdated.

The public report includes coverage, missing tips, field comparisons, accuracy,
draws, MAE, log loss, Brier score and the under-12-point close-band diagnostic.

Field rankings use the published common match set and full winner coverage.
Sparse margin evidence does not receive an MAE tiebreak. Each source comparison
lists its paired match IDs. Punters comparisons use only paired matches. An
absolute tip gap of at least three triggers the retained performance alert.
The read-only weekly GitHub check attaches the report before failing on alerts,
missing predictions, collection problems or staleness.

## Recovery

Keep the schema additive. Roll back by reverting the merge. Recovery must use a
publisher that understands recorded locks and captures. The legacy direct writer
can overwrite locked tips and is not a safe rollback target. Preserve runs,
captures and reports when investigating corrections. Do not reconstruct missing
prospective tips from later source data.
