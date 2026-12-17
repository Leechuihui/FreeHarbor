# Robot Update Rules

This document describes the automated update rules for the FreeHarbor project.

## Update Schedule

A cron job on our own VPS refreshes the project every three hours:

- Runner: `deploy/vps/update.sh` on a single VPS, driven by cron
- Schedule: `17 */3 * * *` (three-hourly, offset from the hour)
- Concurrency: guarded by `flock`, so a slow round never overlaps the next
- Logs: `/var/log/freeharbor.log`

GitHub Actions no longer performs network egress. The repository only stores
results; the pipeline that scrapes and dials nodes runs on the refresh host.

## Freshness Monitoring

The freshness bar at the top of the page follows the last successful publish:

- Normal window: under 3.5 hours between updates
- Stale reminder: the bar stays red past 8 hours
- Failed rounds are logged and skipped by the quality gate, so a bad round
  never overwrites the previous good data

## Update Process

1. **Gate Check** (`tools/status.mjs --should-run`):
   - Checks if data is still fresh (less than 2.5 hours old)
   - Skips full update if data is recent
   - Always runs on manual triggers or code changes

2. **Fetch Sources** (`tools/fetch.mjs`):
   - Downloads node configurations from sources listed in `tools/sources.txt`
   - Supports plain text, base64, and Clash YAML formats
   - Retries failed downloads up to 3 times

3. **Parse & Filter** (`tools/parse.mjs`):
   - Parses all formats into unified internal representation
   - Deduplicates entries
   - Filters out private IPs and invalid ports

4. **TCP Probe** (`tools/probe.mjs`):
   - Tests basic connectivity to each node
   - Limits to 6000 nodes maximum for performance
   - Sorts results by latency

5. **Egress Verification** (`tools/verify.mjs`):
   - Tests actual internet connectivity through each node
   - Uses local xray core for real connection testing
   - Nodes must successfully fetch http://www.gstatic.com/generate_204
   - Concurrent verification limited to 32 nodes
   - Falls back to TCP-only mode if verification fails

6. **Quality Gate** (`tools/quality-gate.mjs`):
   - Ensures minimum node counts before publishing
   - Prevents publishing poor-quality results

7. **Export** (`tools/export.mjs`):
   - Generates subscription files in multiple formats
   - Creates QR codes for easy mobile setup
   - Builds client configurations (Clash, sing-box)
   - Updates documentation and website

8. **Publish**:
   - Commits and pushes all generated files
   - Handles conflicts with automatic rebasing
   - Records baseline metrics for monitoring

## Failure Handling

- `deploy/vps/update.sh` retries the fetch/probe stages with backoff
- The quality gate refuses to publish results that are too thin
- Every round is logged to `/var/log/freeharbor.log`; a failed round leaves
  the previous data in place and the next cron round tries again

## Adding New Sources

To add new node sources:

1. Edit `tools/sources.txt`
2. Add one URL per line
3. Supported formats: plain text lists, base64 subscriptions, Clash YAML
4. Changes trigger immediate update via push webhook