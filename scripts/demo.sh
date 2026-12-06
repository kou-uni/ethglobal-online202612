#!/bin/zsh
# Demo scene for recording. Open http://127.0.0.1:8811 beside this terminal.
# Press Enter to move to each step.
cd "$(dirname "$0")/.."
step() { echo; echo "── $1"; read -r "?   (Enter) "; }
curl -s -XPOST localhost:8811/api/reset >/dev/null

step "1. A travel agent asks about your travel taste (rule: share)"
npm run -s agent -- "Trip Planner" travel

step "2. A shop bot asks about your budget (rule: ask me) -> tap Allow or Deny on the dashboard"
npm run -s agent -- "Shop Bot" budget

step "3. Tap Revoke on Trip Planner, then it asks again"
npm run -s agent -- "Trip Planner" travel
