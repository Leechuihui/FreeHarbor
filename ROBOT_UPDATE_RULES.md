# Robot Update Rules

This document describes the automated update rules for the FreeHarbor project.

## Update Schedule

The project is automatically updated every 3 hours using GitHub Actions:

- Main workflow: `.github/workflows/update.yml`
- Scheduled trigger: Every hour at :07 and :37 (to avoid congestion at :00)
- Actual update frequency: Approximately every 3-3.5 hours due to GitHub cron limitations

## Freshness Monitoring

A watchdog system ensures updates happen even if the main schedule fails:

- Watchdog workflow: `.github/workflows/stale-watchdog.yml`
- Check interval: Every hour at :47
- Thresholds:
  - Normal update window: 3.5 hours maximum between updates
  - Escalation threshold: 8 hours (opens issue if exceeded)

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

Automatic recovery mechanisms:

- Self-healing workflow: `.github/workflows/self-heal.yml`
- Retries failed updates up to 3 times
- Opens GitHub issues for persistent failures
- Automatically closes issues when service recovers

## Adding New Sources

To add new node sources:

1. Edit `tools/sources.txt`
2. Add one URL per line
3. Supported formats: plain text lists, base64 subscriptions, Clash YAML
4. Changes trigger immediate update via push webhook