import { describe, expect, it } from "vitest";
import { isAllowedEmail } from "./allowed";

describe("isAllowedEmail", () => {
  it("matches case-insensitively", () => {
    expect(isAllowedEmail("Me@Example.com", "me@example.com, you@x.io")).toBe(true);
  });
  it("refuses everyone when the list is empty", () => {
    expect(isAllowedEmail("me@example.com", "")).toBe(false);
    expect(isAllowedEmail(null, "me@example.com")).toBe(false);
  });
});
