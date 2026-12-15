# FreeHarbor on a VPS

The refresh pipeline runs on our own VPS instead of GitHub Actions, so the
repository only stores results. Network egress (fetching sources, dialling
every node through Xray) never happens on GitHub's runners.

## One-time setup

```bash
# on the VPS, with a deploy key that can push to this repository
ssh-keygen -t ed25519 -f /root/.ssh/freeharbor_deploy -N ''
# add /root/.ssh/freeharbor_deploy.pub to the repository as a write-enabled deploy key
git config --global url."git@github.com:Leechuihui/FreeHarbor.git".insteadOf "https://github.com/Leechuihui/FreeHarbor.git"
ROOT=/opt/freeharbor deploy/vps/install.sh
```

`install.sh` clones (or fast-forwards) the repository, installs node
dependencies, downloads the pinned Xray core into `.bin/`, and adds this cron
entry:

```
17 */3 * * * /usr/bin/flock -n /opt/freeharbor/.cron.lock /opt/freeharbor/deploy/vps/update.sh >> /var/log/freeharbor.log 2>&1
```

## A round

`update.sh` mirrors the old workflow: fetch → parse → TCP probe → real egress
verification → quality gate → kernel index → stamp → export → commit → push,
then records the verified baseline in a second commit.

Tunables:

| variable | default | meaning |
|---|---|---|
| `PROBE_LIMIT` | 6000 | max nodes to TCP-probe per round |
| `VERIFY_CONCURRENCY` | 24 | parallel egress dials |

Logs: `/var/log/freeharbor.log`. A failed round leaves the previous data in
place; the next cron round retries.

## GitHub Actions

Schedules were removed from `update` / `chain` / `self-heal` /
`stale-watchdog`; they remain as manual fallbacks only. Pages publishes from
the `main` branch directly, so no workflow is needed to release.
