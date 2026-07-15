import { describe, expect, it } from "vitest";
import {
  formatRecoveryOutcome,
  type StuckSessionRecoveryOutcome,
} from "./diagnostic-session-recovery.js";

describe("formatRecoveryOutcome", () => {
  it("formats aborted outcome with all properties", () => {
    const outcome: StuckSessionRecoveryOutcome = {
      status: "aborted",
      action: "abort_embedded_run",
      sessionId: "test-session-123",
      sessionKey: "test-key-456",
      activeSessionId: "active-session-789",
      activeWorkKind: "lane_task",
      lane: "worker-lane-1",
      aborted: true,
      drained: false,
      forceCleared: true,
      released: 1,
      queuedCount: 5,
    };

    expect(formatRecoveryOutcome(outcome)).toBe(
      "status=aborted action=abort_embedded_run sessionId=test-session-123 sessionKey=test-key-456 activeSessionId=active-session-789 activeWorkKind=lane_task lane=worker-lane-1 aborted=true drained=false forceCleared=true released=1 queuedCount=5",
    );
  });

  it("formats released outcome", () => {
    const outcome: StuckSessionRecoveryOutcome = {
      status: "released",
      action: "release_lane",
      sessionId: "test-session",
      sessionKey: "test-key",
      released: 2,
    };

    expect(formatRecoveryOutcome(outcome)).toBe(
      "status=released action=release_lane sessionId=test-session sessionKey=test-key released=2",
    );
  });

  it("formats skipped outcome with lane queues", () => {
    const outcome: StuckSessionRecoveryOutcome = {
      status: "skipped",
      action: "observe_only",
      sessionId: "sess-1",
      sessionKey: "key-1",
      reason: "active_embedded_run",
      activeCount: 10,
      queuedCount: 20,
    };

    expect(formatRecoveryOutcome(outcome)).toBe(
      "status=skipped action=observe_only sessionId=sess-1 sessionKey=key-1 reason=active_embedded_run laneActive=10 laneQueued=20",
    );
  });

  it("formats noop outcome", () => {
    const outcome: StuckSessionRecoveryOutcome = {
      status: "noop",
      action: "none",
      sessionId: "noop-sess",
      sessionKey: "noop-key",
      reason: "no_active_work",
    };

    expect(formatRecoveryOutcome(outcome)).toBe(
      "status=noop action=none sessionId=noop-sess sessionKey=noop-key reason=no_active_work",
    );
  });

  it("formats failed outcome with error", () => {
    const outcome: StuckSessionRecoveryOutcome = {
      status: "failed",
      action: "none",
      sessionId: "fail-sess",
      sessionKey: "fail-key",
      reason: "exception",
      error: "Something went wrong",
    };

    expect(formatRecoveryOutcome(outcome)).toBe(
      "status=failed action=none sessionId=fail-sess sessionKey=fail-key reason=exception error=Something went wrong",
    );
  });

  it("uses fallbacks for missing sessionId and sessionKey", () => {
    const outcome: StuckSessionRecoveryOutcome = {
      status: "released",
      action: "release_lane",
      released: 0,
    };

    expect(formatRecoveryOutcome(outcome)).toBe(
      "status=released action=release_lane sessionId=unknown sessionKey=unknown released=0",
    );
  });

  it("falls back to activeSessionId for missing sessionId when available", () => {
    const outcome: StuckSessionRecoveryOutcome = {
      status: "released",
      action: "release_lane",
      activeSessionId: "active-123",
      released: 0,
    };

    expect(formatRecoveryOutcome(outcome)).toBe(
      "status=released action=release_lane sessionId=active-123 sessionKey=unknown activeSessionId=active-123 released=0",
    );
  });
});
