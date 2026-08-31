import { describe, expect, it } from "vitest";
import { canTransition, taskTiming } from "../src/features/tasks/workflow";
import type { PermissionCode } from "../src/types/auth";

describe("task workflow", () => {
  const technician: PermissionCode[] = ["task.read", "task.update"];
  it("allows technician work transitions but not closing", () => {
    expect(canTransition("ASSIGNED", "IN_PROGRESS", technician)).toBe(true);
    expect(canTransition("IN_PROGRESS", "WAITING", technician)).toBe(true);
    expect(canTransition("WAITING", "IN_PROGRESS", technician)).toBe(true);
    expect(canTransition("IN_PROGRESS", "COMPLETED_WORK", technician)).toBe(true);
    expect(canTransition("VERIFICATION", "CLOSED", technician)).toBe(false);
  });
  it("denies invalid direct close", () => expect(canTransition("NEW", "CLOSED", ["task.approve"])).toBe(false));
  it("calculates overdue from due date and status", () => {
    expect(taskTiming("IN_PROGRESS", new Date(Date.now() - 1000)).overdue).toBe(true);
    expect(taskTiming("CLOSED", new Date(Date.now() - 1000)).overdue).toBe(false);
  });
});
