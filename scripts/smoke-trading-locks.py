"""Exercise an isolated local Signal Forge server using synthetic operator credentials."""
import base64
import hashlib
import hmac
import json
import os
import time
import urllib.error
import urllib.request

token = os.environ["OPERATOR_API_TOKEN"]


def check(route, expected, body=None, code=None, authorized=True, extra_headers=None, response_header=None):
    headers = {"Content-Type": "application/json"}
    if authorized:
        headers["Authorization"] = "Bearer " + token
    headers.update(extra_headers or {})
    req = urllib.request.Request("http://127.0.0.1:3000" + route, headers=headers, data=None if body is None else json.dumps(body).encode())
    try:
        with urllib.request.urlopen(req, timeout=3) as response:
            status, data = response.status, json.load(response)
            result_headers = response.headers
    except urllib.error.HTTPError as response:
        status, data = response.code, json.load(response)
        result_headers = response.headers
    assert status == expected, (route, status, expected)
    assert code is None or data.get("code") == code, (route, data.get("code"), code)
    if response_header:
        key, fragment = response_header
        assert fragment in result_headers.get(key, ""), (route, key, "missing expected header")
    print(route, status, code or "")
    return data

for attempt in range(50):
    try:
        check("/api/health", 200)
        break
    except OSError:
        time.sleep(0.2)
else:
    raise RuntimeError("Server unavailable")
# No real exchange or cloud credentials: the container has --network none.
# Verify the public/owner boundary and financial provenance before emergency halt.
monitor = check("/api/monitor/health", 200, authorized=False, response_header=("Cache-Control", "no-store"))
assert monitor["monitor"]["lastHealAction"] == "Detailed recovery diagnostics are private."

# Exercise the real SSE route twice: reconnect after client disconnect,
# parse a complete heartbeat event, and verify its public projection.
def check_monitor_stream():
    request = urllib.request.Request("http://127.0.0.1:3000/api/monitor/stream",
                                     headers={"Accept": "text/event-stream"})
    with urllib.request.urlopen(request, timeout=5) as response:
        assert response.status == 200
        assert response.headers.get("Content-Type", "").startswith("text/event-stream")
        assert "no-store" in response.headers.get("Cache-Control", "")
        event, data_lines = None, []
        for _ in range(30):
            raw = response.readline(65537)
            assert raw and len(raw) <= 65536, "Missing or oversized SSE line"
            line = raw.decode("utf-8").rstrip("\r\n")
            if line.startswith("event:"):
                event = line.split(":", 1)[1].strip()
            elif line.startswith("data:"):
                data_lines.append(line.split(":", 1)[1].lstrip())
            elif not line:
                if event == "heartbeat":
                    heartbeat = json.loads("\n".join(data_lines))
                    assert heartbeat["lastHealAction"] == "Detailed recovery diagnostics are private."
                    assert set(heartbeat) == set(monitor["monitor"]), "Unexpected SSE diagnostic fields"
                    return
                event, data_lines = None, []
        raise AssertionError("Heartbeat missing from monitor stream")

check_monitor_stream()
check_monitor_stream()
print("SSE heartbeat privacy and reconnect verified")

for route in ["/api/alerts/history", "/api/digest/status"]:
    check(route, 401, authorized=False)
    check(route, 200, response_header=("Cache-Control", "no-store"))
for route in ["/api/alerts/email", "/api/digest/dispatch"]:
    check(route, 401, {}, authorized=False)

check("/api/execution/state", 401, authorized=False)
execution_snapshot = check("/api/execution/state", 200, response_header=("Cache-Control", "no-store"))
assert execution_snapshot["personalLedger"] is False and execution_snapshot["settlementVerified"] is False
assert execution_snapshot["provenance"] == "SHARED_UNVERIFIED_EXECUTION_STATE"
for route in ["/api/execution/order", "/api/execution/close", "/api/execution/settle-cross"]:
    check(route, 401, {}, authorized=False)
for route in ["/api/autonomous/state","/api/autonomous/tune","/api/autonomous/liquidation-state","/api/arbitrage/status","/api/copy-trading/status","/api/reports/auto","/api/forge-capital/state"]:
    check(route, 401, authorized=False)
    check(route, 200, response_header=("Cache-Control", "no-store"))
for route in ["/api/autonomous/tune","/api/autonomous/emergency-liquidate","/api/autonomous/toggle","/api/autonomous/tick","/api/arbitrage/execute","/api/copy-trading/toggle","/api/copy-trading/mirror","/api/reports/performance","/api/forge-capital/config","/api/forge-capital/reconcile","/api/forge-capital/module-status","/api/forge-capital/route","/api/forge-capital/api-error","/api/step2/approve-execute","/api/forge-capital/failsafe/challenge","/api/forge-capital/failsafe/recover"]:
    check(route, 401, {}, authorized=False)
check("/api/pipeline/dashboard-snapshot", 401, authorized=False)
pipeline = check("/api/pipeline/dashboard-snapshot", 200, response_header=("Cache-Control", "no-store"))
assert pipeline["provenance"] == "SHARED_UNVERIFIED_PIPELINE"
assert pipeline["personalLedger"] is False and pipeline["settlementVerified"] is False
for route in ["/api/pipeline/entry-zone/execute", "/api/pipeline/pre-pump/execute-support", "/api/pipeline/telegram-queue/retry"]:
    check(route, 401, {}, authorized=False)
check("/api/portfolio/state", 401, authorized=False)
portfolio_snapshot = check("/api/portfolio/state", 200, response_header=("Cache-Control", "no-store"))
assert portfolio_snapshot["personalPortfolio"] is False and portfolio_snapshot["settlementVerified"] is False
for route in ["/api/portfolio/config", "/api/portfolio/holdings", "/api/portfolio/rebalance", "/api/portfolio/reset"]:
    check(route, 401, {}, authorized=False)
check("/api/freqtrade/state", 401, authorized=False)
check("/api/freqtrade/state", 200, response_header=("Cache-Control", "no-store"))
for route in ["/api/freqtrade/mode", "/api/freqtrade/signal/execute", "/api/freqtrade/positions/1/close", "/api/freqtrade/tick", "/api/freqtrade/rpc/command", "/api/freqtrade/audit/dispatch"]:
    check(route, 401, {}, authorized=False)
for route in ["/api/notifications/health", "/api/notifications/ledger", "/api/notifications/settings"]:
    check(route, 401, authorized=False)
    check(route, 200, response_header=("Cache-Control", "no-store"))
check("/api/notifications/ledger?limit=invalid", 400, code="INVALID_NOTIFICATION_LEDGER_LIMIT")
check("/api/notifications/ledger?limit=101", 400, code="INVALID_NOTIFICATION_LEDGER_LIMIT")
for route in ["/api/notifications/settings", "/api/notifications/manual-digest", "/api/notifications/telegram/verify", "/api/notifications/policy", "/api/notifications/retry"]:
    check(route, 401, {}, authorized=False)
feed = check("/api/telegram/feed", 200, authorized=False)
assert "notificationHealth" not in feed and "channelChatId" not in feed
assert all("targetChatId" not in item and "errorDetail" not in item for item in feed["structuredSignals"])
check("/api/telegram/streams/status", 401, authorized=False)
check("/api/telegram/webhook/info", 401, authorized=False)
check("/api/telegram/webhook/drill", 401, {}, authorized=False)
drill = check("/api/telegram/webhook/drill", 200, {"update_id":12345,"message":{"chat":{"id":123456,"type":"private"},"text":"/audit"}})
assert drill["simulated"] is True and drill["deliveryAttempted"] is False
check("/api/telegram/webhook", 401, {"update_id":12345}, authorized=True)
check("/api/vault/state", 401, authorized=False)
snapshot = check("/api/vault/state", 200, response_header=("Cache-Control", "no-store"))
assert snapshot["provenance"] == "UNVERIFIED_RESEARCH_SIMULATION"
assert snapshot["settlementVerified"] is False and snapshot["personalLedger"] is False
check("/api/vault/record-gain", 423, {"realizedPnlUsd": 1}, "UNVERIFIED_VAULT_GAIN_DISABLED")
after = check("/api/vault/state", 200)
assert after["vault"]["stateVersion"] == snapshot["vault"]["stateVersion"], "Rejected gain mutated the vault"
fable = check("/api/fable/status", 200, authorized=False)
assert "approvalToken" not in fable["snapshot"]["deploymentTicket"]
assert fable["snapshot"]["deploymentTicket"]["stage"] == "PAPER_TRADING"
for route in ["/api/fable/evolve", "/api/fable/risk/evaluate", "/api/fable/options/price"]:
    check(route, 401, {}, authorized=False)
check("/api/auth/session", 401, authorized=False, response_header=("Set-Cookie", "Max-Age=0"))
check("/api/auth/session/logout", 200, {}, authorized=False, response_header=("Set-Cookie", "Max-Age=0"))

# Synthetic HMAC session signed with the disposable container-only key.
# Confirm malformed current Firebase identity cannot fall back to this valid old session.
uid = base64.urlsafe_b64encode(b"fixture-operator").decode().rstrip("=")
payload = "v2." + uid + ".SUPER_ADMIN." + str(int(time.time() * 1000) + 60000) + ".fixture-nonce"
signature = hmac.new(os.environ["SESSION_SIGNING_KEY"].encode(), payload.encode(), hashlib.sha256).hexdigest()
legacy = payload + "." + signature
check("/api/pipeline/dashboard-snapshot", 403, code="OWNER_CONTROL_REQUIRED", authorized=False,
      extra_headers={"X-Signal-Session": legacy})
for route in ["/api/pipeline/entry-zone/execute", "/api/pipeline/pre-pump/execute-support", "/api/pipeline/telegram-queue/retry"]:
    check(route, 403, {}, "OWNER_CONTROL_REQUIRED", authorized=False, extra_headers={"X-Signal-Session": legacy})
for route in ["/api/notifications/health", "/api/notifications/ledger", "/api/notifications/settings"]:
    check(route, 403, code="OWNER_CONTROL_REQUIRED", authorized=False, extra_headers={"X-Signal-Session": legacy})
for route in ["/api/notifications/settings", "/api/notifications/manual-digest", "/api/notifications/telegram/verify", "/api/notifications/policy", "/api/notifications/retry"]:
    check(route, 403, {}, "OWNER_CONTROL_REQUIRED", authorized=False, extra_headers={"X-Signal-Session": legacy})
for route in ["/api/alerts/history", "/api/digest/status"]:
    check(route, 403, code="OWNER_CONTROL_REQUIRED", authorized=False, extra_headers={"X-Signal-Session": legacy})
for route in ["/api/alerts/email", "/api/digest/dispatch"]:
    check(route, 403, {}, "OWNER_CONTROL_REQUIRED", authorized=False, extra_headers={"X-Signal-Session": legacy})
check("/api/fable/evolve", 403, {}, "OWNER_CONTROL_REQUIRED", authorized=False,
      extra_headers={"X-Signal-Session": legacy})
check("/api/fable/evolve", 401, {}, "CURRENT_IDENTITY_NOT_OPERATOR", authorized=False,
      extra_headers={"X-Signal-Session": legacy, "X-Firebase-Id-Token": "invalid-fixture"})
check("/api/fable/evolve", 401, {}, "CURRENT_IDENTITY_NOT_OPERATOR", authorized=False,
      extra_headers={"Cookie": "sf_session=" + legacy, "Sec-Fetch-Site": "same-origin",
                     "X-Firebase-Id-Token": "invalid-fixture"})

for route, payload in [("/api/execution/mode", {"mode":"LIVE"}), ("/api/freqtrade/mode", {"mode":"LIVE"}), ("/api/fable/deployment/approve-live", {})]:
    check(route, 423, payload, "LIVE_TRADING_DISABLED")
halt = "/api/forge-capital/failsafe"
check(halt + "/engage", 401, {}, authorized=False)
assert check(halt + "/engage", 200, {"reason":"Verification"})["state"]["failSafe"]["engaged"]
for route in ["/api/execution/mode", "/api/freqtrade/mode", "/api/fable/deployment/approve-live"]:
    check(route, 423, {"mode": "LIVE"}, "LIVE_TRADING_DISABLED")
for route in ["/api/execution/order", "/api/step2/approve-execute", "/api/freqtrade/signal/execute"]:
    check(route, 423, {}, "EMERGENCY_HALT_ACTIVE")
check(halt + "/recover", 403, {"challengeId":"invalid","confirmationCode":"invalid"})
state = check(halt + "/status", 200)
assert state["state"] == "HALTED_CONFIRMED" and state["executionEnabled"] is False
