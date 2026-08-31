import { describe, expect, it } from "vitest";
import { can } from "../src/lib/auth/authorization";
import { hashPassword, isPasswordValid, verifyPassword } from "../src/lib/auth/password";

describe("password security", () => {
  it("hashes a password and verifies only the matching password", async () => {
    const hash = await hashPassword("A-secure-password-2026");
    await expect(verifyPassword("A-secure-password-2026", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("enforces the minimum password length", () => {
    expect(isPasswordValid("short-password")).toBe(true);
    expect(isPasswordValid("short")).toBe(false);
  });
});

describe("authorization", () => {
  it("allows assigned permissions and denies unassigned permissions", () => {
    const user: { permissions: "user.read"[] } = { permissions: ["user.read"] };
    expect(can(user, "user.read")).toBe(true);
    expect(can(user, "user.manage")).toBe(false);
  });
});
