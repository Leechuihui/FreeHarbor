# FreeHarbor refresh runner

The refresh pipeline runs on a dedicated runner instead of GitHub Actions, so the
repository only stores results. Network egress (fetching sources, dialling
every node through Xray) never happens on GitHub's runners.

## One-time setup

```bash
# on the refresh host; either a write-enabled deploy key, or a token:
GITHUB_TOKEN=<token with repo scope> ROOT=/opt/freeharbor deploy/vps/install.sh
```

With a token the installer stores it in `/root/.git-credentials` (mode 600)
and uses HTTPS. A deploy key works too if the account allows it.

`install.sh` clones (or fast-forwards) the repository, installs node
dependencies, downloads the pinned Xray core into `.bin/`, and adds this cron
entry:

```
17 */3 * * * /usr/bin/flock -n /opt/freeharbor/.cron.lock /opt/freeharbor/deploy/vps/update.sh >> /var/log/freeharbor.log 2>&1
```

**cron reads the host time zone, so this box must be on UTC.** `*/3` fires at
00/03/06/09/12/15/18/21 on the hour offset in the box's zone. With the host on
UTC the slots are `03:17`, `06:17`, … **UTC** — there is no 01:17 or 02:17
UTC. Waiting for "09:17" because a clock is on UTC+8 therefore waits for a
round that never comes; convert to UTC (11:17 CST is 03:17 UTC) or ask the box
for its zone before scheduling around a number.

## A round

`update.sh` mirrors the old workflow: fetch → parse → TCP probe → real egress
verification → quality gate → kernel index → stamp → export → commit → push,
then records the verified baseline in a second commit.

Tunables:

| variable | default | meaning |
|---|---|---|
| `PROBE_LIMIT` | 300 | max nodes to TCP-probe per round |
| `NODE_LIMIT` | 20 | published nodes, lowest latency wins |
| `VERIFY_CONCURRENCY` | 4 | parallel egress dials |
| `JITTER` | 1200 | random startup delay in seconds |

Logs: `/var/log/freeharbor.log`. A failed round leaves the previous data in
place; the next cron round retries.

## Tests (replaces CI)

```
43 */6 * * * /usr/bin/flock -n /opt/freeharbor/.cron-test.lock /opt/freeharbor/deploy/vps/test.sh >> /var/log/freeharbor-test.log 2>&1
```

`test.sh` runs `npm test` (parse / clash / kernel / export / page / clients
regressions). It performs no outbound dialing, so it is safe to keep on any
machine.

## GitHub Actions

Schedules were removed from `update` / `chain` / `self-heal` /
`stale-watchdog`; they remain as manual fallbacks only. Pages publishes from
the `main` branch directly, so no workflow is needed to release.
