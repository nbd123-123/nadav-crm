import { describe, expect, it } from "vitest";
import { toInternational, whatsappUrl } from "./phone";

describe("toInternational", () => {
  it.each([
    ["054-2233091", "972542233091"],
    ["0542233091", "972542233091"],
    ["+972 54 223 3091", "972542233091"],
    ["972542233091", "972542233091"],
    ["00972542233091", "972542233091"],
    ["542233091", "972542233091"],
    ["02-6543210", "97226543210"],
    ["+44 7700 900123", "447700900123"],
  ])("%s → %s", (raw, expected) => {
    expect(toInternational(raw)).toBe(expected);
  });

  it.each([null, "", "abc", "123", "0541"])("rejects %s", (raw) => {
    expect(toInternational(raw)).toBeNull();
  });
});

describe("whatsappUrl", () => {
  it("builds a wa.me link", () => {
    expect(whatsappUrl("054-2233091")).toBe("https://wa.me/972542233091");
  });
  it("is null without a usable number", () => {
    expect(whatsappUrl("12")).toBeNull();
  });
});
