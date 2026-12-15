#!/usr/bin/env bash
# 单元测试（替代 GitHub Actions 的 CI）：每 6 小时由 cron 跑一次。
# 只做纯计算与渲染回归，不发起任何出网拨号。
set -euo pipefail

cd "$(dirname "$0")/../.."

exec 8>".test.lock"
if ! flock -n 8; then
  echo "another test round is running, skip"
  exit 0
fi

if [ ! -d node_modules ]; then
  npm ci --no-audit --no-fund
fi

npm test
