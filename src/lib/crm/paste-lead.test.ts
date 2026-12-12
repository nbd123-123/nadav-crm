import { describe, expect, it } from "vitest";
import { parsePastedLead } from "./paste-lead";

describe("parsePastedLead", () => {
  it("reads FormSubmit's label / value table as copied from Gmail", () => {
    const text = "New submission\n\nname\nדנה לוי\nphone\n054-1234567\nemail\ndana@example.com\nmessage\nאתר לסטודיו יוגה";
    expect(parsePastedLead(text)).toEqual({ name: "דנה לוי", phone: "054-1234567", email: "dana@example.com", message: "אתר לסטודיו יוגה" });
  });
  it("reads 'label: value' lines, also with tabs", () => {
    expect(parsePastedLead("שם: רון\nטלפון:\t052 765 4321\nמייל: ron@x.io")).toMatchObject({ name: "רון", phone: "052 765 4321", email: "ron@x.io" });
  });
  it("falls back to finding a phone and an email anywhere", () => {
    expect(parsePastedLead("היי, זה אבי 0501112222 avi@x.co תחזור אליי")).toMatchObject({ name: "", phone: "0501112222", email: "avi@x.co" });
  });
  it("leaves an empty label empty", () => {
    expect(parsePastedLead("name\nphone\n0541234567").name).toBe("");
  });
});
