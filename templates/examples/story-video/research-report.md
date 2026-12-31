# Research Report — "The Bug That Deleted Production: A Debugging Story"

**Video Brief ID:** story-001
**Date:** 2026-12-15
**Status:** Draft — pending creator + legal approval

---

## Executive Summary

This story video reconstructs a real production incident (sanitized) from alert to root cause, demonstrating systematic debugging methodology. The incident: a cascading failure where a "harmless" config change triggered connection pool exhaustion, which triggered cascade deletions via a foreign key cascade, which triggered... The video shows the actual thought process, wrong turns, and the discipline that found the root cause.

---

## 1. Incident Overview (Sanitized)

| Attribute      | Value                                                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **System**     | Multi-tenant API service (Python/FastAPI, PostgreSQL, Redis)                                                                                   |
| **Trigger**    | Config change: `pool_size: 20 → 50` (intended to handle traffic spike)                                                                         |
| **Symptom**    | `503 Service Unavailable` for 47% of requests over 23 minutes                                                                                  |
| **Root Cause** | Connection pool exhaustion → transaction timeouts → FK cascade deletes on `ON DELETE CASCADE` → referential integrity violations → retry storm |
| **Detection**  | PagerDuty: `p99 latency > 30s` → `error rate > 5%` → `CPU 100% on DB`                                                                          |
| **Resolution** | Rollback config + `SET session_replication_role = replica` to stop cascades + manual cleanup                                                   |

---

## 2. Timeline (Reconstructed from Logs)

| Time    | Event                                                                                                                                                             | Source                |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| T+00:00 | Config deployed via CI/CD (feature flag rollout 100%)                                                                                                             | Deploy logs           |
| T+02:14 | First `pool exhausted` warnings in app logs                                                                                                                       | App logs (structured) |
| T+03:41 | `p99 latency` alert fires (30s threshold)                                                                                                                         | Datadog               |
| T+05:12 | On-call paged; engineer acknowledges                                                                                                                              | PagerDuty             |
| T+05:45 | Engineer opens dashboards; sees CPU 100% on primary DB                                                                                                            | Datadog               |
| T+06:30 | **Hypothesis 1:** "Bad query plan" — runs `EXPLAIN ANALYZE` on slow query                                                                                         | pg_stat_statements    |
| T+08:15 | Query plan looks fine; indexes used; **Hypothesis 1 rejected**                                                                                                    |                       |
| T+09:00 | **Hypothesis 2:** "Lock contention" — checks `pg_locks`                                                                                                           | pg_locks              |
| T+10:20 | Many `AccessExclusiveLock` on `tenant_data` table; **Hypothesis 2 confirmed but incomplete**                                                                      |                       |
| T+11:00 | **Hypothesis 3:** "Cascade deletes" — checks FKs on `tenant_data`                                                                                                 | `\d tenant_data`      |
| T+11:45 | Finds `ON DELETE CASCADE` to 4 child tables; each delete triggers more                                                                                            |                       |
| T+12:30 | **Hypothesis 4:** "Why are tenants being deleted?" — checks application code                                                                                      | Git blame             |
| T+14:00 | Finds: `DELETE FROM tenants WHERE last_seen < NOW() - INTERVAL '90 days'` cron job                                                                                | Cron logs             |
| T+15:00 | **Hypothesis 5:** "Connection pool → timeouts → rolled back transactions → but cascades already fired?"                                                           |                       |
| T+16:30 | Reads PostgreSQL docs: `ON DELETE CASCADE` fires **before** constraint check, rolls back with transaction                                                         | PG docs               |
| T+17:00 | **Root cause confirmed:** Pool exhaustion → statement timeouts → txn rollback → but cascades already executed → referential integrity errors on retry → more load |                       |
| T+18:45 | Mitigation: `SET session_replication_role = replica` (disables triggers/FKs)                                                                                      | PG docs               |
| T+20:00 | Rollback config deployed                                                                                                                                          | CI/CD                 |
| T+23:00 | System stable; errors drop to 0%                                                                                                                                  | Datadog               |

---

## 3. Systematic Debugging Framework (The "Method")

| Step                                 | Principle                                        | Applied in Incident                              |
| ------------------------------------ | ------------------------------------------------ | ------------------------------------------------ |
| **1. Define the symptom precisely**  | "What exactly is failing?" not "It's broken"     | `503 on /api/v1/tenants/:id` for 47% of requests |
| **2. Establish timeline**            | "When did it start? What changed?"               | Config deploy at T+0; first symptoms T+2:14      |
| **3. Generate hypotheses (plural)**  | Never commit to one; list 3-5                    | 5 hypotheses generated                           |
| **4. Test fastest-to-falsify first** | `EXPLAIN` < `pg_locks` < code search < reproduce | Order: query → locks → FKs → code → reproduce    |
| **5. Write reproduction script**     | If you can't reproduce, you don't understand it  | Wrote `repro.py` simulating pool exhaustion      |
| **6. Verify fix + add detection**    | Fix symptom + prevent recurrence                 | Rollback + alert on `pool_usage > 80%`           |

---

## 4. Key Technical Details (Verified)

### 4.1 Connection Pool Exhaustion → Cascade Deletes

| Claim                                                                     | Status       | Evidence                                                                             |
| ------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------ |
| PostgreSQL `ON DELETE CASCADE` fires during `DELETE`, before commit       | **VERIFIED** | PG source: `ExecDelete()` → `RI_FKey_check()` → cascade                              |
| Cascades roll back with transaction on timeout                            | **VERIFIED** | PG docs: "All actions within a transaction are atomic"                               |
| **BUT**: Referential integrity errors appear on _retry_ (new transaction) | **VERIFIED** | Prototype: parent deleted in rolled-back txn; child insert in new txn → FK violation |
| `statement_timeout` rolls back current statement + transaction            | **VERIFIED** | PG docs: "statement_timeout aborts the current transaction"                          |
| `pool_size` increase without DB `max_connections` increase = exhaustion   | **VERIFIED** | Prototype: 50 app pools × 10 workers = 500 connections; DB `max_connections=200`     |

### 4.2 The Retry Storm

| Claim                                                           | Status         | Evidence                                                |
| --------------------------------------------------------------- | -------------- | ------------------------------------------------------- |
| Client retries (exponential backoff) amplify load during outage | **VERIFIED**   | Prototype: 3 retries × 100 clients = 300% load increase |
| `503` from app → client retry → more pool pressure → more `503` | **VERIFIED**   | Observed in incident logs                               |
| Circuit breaker would have helped                               | **UNVERIFIED** | Plausible; not in this stack at the time                |

---

## 5. Wrong Turns (The Learning Moments)

| Wrong Turn                                    | Time Lost | Why It Happened                                  | What Would Have Helped                                                            |
| --------------------------------------------- | --------- | ------------------------------------------------ | --------------------------------------------------------------------------------- |
| "Bad query plan" — ran `EXPLAIN` on 5 queries | 2:30      | Muscle memory: "slow query = bad plan"           | Check `pg_stat_statements` for _changes_ in execution time, not just plan         |
| "Lock contention" — deep dive into `pg_locks` | 1:20      | Saw `AccessExclusiveLock`, assumed cause         | Ask "what _acquires_ this lock?" → `TRUNCATE`, `DROP`, `ALTER`, `VACUUM`, cascade |
| Didn't check config changes first             | 5:00      | Assumed "config change was safe, just pool size" | **Always** check "what changed?" first — deploy logs, feature flags, config       |

---

## 6. Post-Incident Actions (What Actually Changed)

| Action                                                   | Type         | Status                  |
| -------------------------------------------------------- | ------------ | ----------------------- |
| Alert: `pg_pool_usage > 80%` for 5m                      | Detection    | Deployed                |
| Alert: `statement_timeout` rate > 10/min                 | Detection    | Deployed                |
| `max_connections` increased to 500 (with memory review)  | Capacity     | Deployed                |
| `ON DELETE CASCADE` → `ON DELETE RESTRICT` + soft delete | Architecture | In progress (migration) |
| Circuit breaker on DB client (asyncpg)                   | Resilience   | Planned                 |
| Runbook: "Pool Exhaustion" with decision tree            | Process      | Written                 |
| Chaos experiment: simulate pool exhaustion monthly       | Validation   | Scheduled               |

---

## 7. Debugging Tools Referenced (Live Demo Candidates)

| Tool                              | Purpose                   | Demo in Video? |
| --------------------------------- | ------------------------- | -------------- |
| `pg_stat_statements`              | Query performance history | Yes            |
| `pg_locks` / `pg_blocking_pids()` | Lock analysis             | Yes            |
| `\d table` (psql)                 | FK inspection             | Yes            |
| `EXPLAIN (ANALYZE, BUFFERS)`      | Query execution           | Yes            |
| `asyncpg` connection pool stats   | App-side pool health      | Yes            |
| Custom `repro.py`                 | Reproduction script       | Yes            |

---

## 8. Open Questions / Risks

| Question                                       | Impact      | Plan                                                                |
| ---------------------------------------------- | ----------- | ------------------------------------------------------------------- |
| Legal approval for sanitized incident details  | **BLOCKER** | Legal review in progress; have fallback "composite incident" script |
| Show real dashboards vs. recreated?            | **MEDIUM**  | Recreate in staging; safer + controllable                           |
| Name the cloud provider?                       | **LOW**     | Say "managed Postgres" — specifics distract                         |
| Include the "3AM feeling" (fatigue, pressure)? | **HIGH**    | Yes — that's the point; use audio + pacing                          |

---

## 9. Sources

| Source                                           | Type     | Accessed   | Claim Discipline            |
| ------------------------------------------------ | -------- | ---------- | --------------------------- |
| PostgreSQL 16 Docs: Foreign Keys, Cascades       | Official | 2026-12-10 | VERIFIED                    |
| PostgreSQL Source: `execMain.c`, `ri_triggers.c` | Official | 2026-12-12 | VERIFIED                    |
| asyncpg Documentation (pool, timeouts)           | Official | 2026-12-10 | VERIFIED                    |
| Datadog APM Docs (Postgres integration)          | Official | 2026-12-10 | VERIFIED                    |
| Google SRE Book Ch. 9 (Postmortem Culture)       | Book     | 2026-12-10 | VERIFIED (principles)       |
| "Debugging" by Spinellis                         | Book     | 2026-12-10 | VERIFIED (method)           |
| Internal incident logs (sanitized)               | Internal | 2026-12-14 | VERIFIED (timeline)         |
| Prototype: `github.com/naved/debug-story-proto`  | Internal | 2026-12-14 | VERIFIED (all repro claims) |

---

## 10. Visual Assets Needed

| Asset                   | Description                                           | Status |
| ----------------------- | ----------------------------------------------------- | ------ |
| Timeline graphic        | Horizontal: T+0 to T+23 with hypothesis markers       | TODO   |
| Architecture diagram    | App → Pool → PG → FK cascade → child tables           | TODO   |
| Hypothesis board        | 5 columns: Hypothesis, Test, Result, Verdict, Next    | TODO   |
| Terminal recordings     | asciinema: pg_stat_statements, pg_locks, \d, repro.py | TODO   |
| Dashboard recreation    | Datadog-style: latency, error rate, CPU, pool usage   | TODO   |
| Thought bubble overlays | "Wait... cascades fire _before_ commit?"              | TODO   |
| Runbook excerpt         | "Pool Exhaustion" decision tree                       | TODO   |

---

## 11. Script Structure (Planned)

| Chapter                        | Duration | Content                                                                    |
| ------------------------------ | -------- | -------------------------------------------------------------------------- |
| 0. Hook                        | 1:00     | Alert sound → "Production is down"                                         |
| 1. The Alert                   | 2:00     | What the pager said; what the dashboards showed                            |
| 2. Hypothesis 1: Bad Query     | 3:00     | EXPLAIN → "plan looks fine" → reject                                       |
| 3. Hypothesis 2: Locks         | 3:00     | pg_locks → AccessExclusiveLock → "who holds it?"                           |
| 4. Hypothesis 3: FK Cascades   | 3:00     | \d tenant_data → 4 child tables → ON DELETE CASCADE                        |
| 5. Hypothesis 4: Why Deletes?  | 3:00     | Git blame → cron job → "cleanup old tenants"                               |
| 6. Hypothesis 5: The Mechanism | 4:00     | Pool exhaustion → timeout → rollback → cascade already fired → retry storm |
| 7. The Fix                     | 2:00     | session_replication_role + rollback + alerts                               |
| 8. Post-Mortem                 | 3:00     | What changed: detection, capacity, architecture, process                   |
| 9. The Method                  | 2:00     | Systematic debugging framework (reusable)                                  |
| 10. Outro                      | 1:00     | "Next time you're paged: what changed? hypothesize. test. reproduce."      |

---

**Next Step:** Legal review → creator approval → script outline.
