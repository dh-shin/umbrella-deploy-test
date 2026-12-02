import { describe, it, expect } from "vitest";
import { buildMessages, parseAdvice, ruleAdvice } from "./advice.js";

const days = [
  { date: "2026-11-24", min: 3, max: 11, rain: 20 },
  { date: "2026-11-25", min: 5, max: 9, rain: 70 },
  { date: "2026-11-26", min: 2, max: 8, rain: 50 },
];

describe("parseAdvice", () => {
  it("accepts the shape we asked for", () => {
    const text = '{"advice":"수요일엔 우산을 챙기세요.","umbrella":true}';
    expect(parseAdvice(text)).toEqual({ advice: "수요일엔 우산을 챙기세요.", umbrella: true });
  });
  it("accepts leading blank lines", () => {
    expect(parseAdvice('\n\n{"advice":"맑아요.","umbrella":false}').umbrella).toBe(false);
  });
  it("rejects text that is not JSON", () => {
    expect(() => parseAdvice("Sure! Here is the JSON: {...}")).toThrow();
  });
  it("rejects a missing field", () => {
    expect(() => parseAdvice('{"advice":"맑아요."}')).toThrow("umbrella");
  });
  it("rejects the wrong type", () => {
    expect(() => parseAdvice('{"advice":"맑아요.","umbrella":"no"}')).toThrow("umbrella");
  });
  it("rejects advice that is too long", () => {
    const text = JSON.stringify({ advice: "가".repeat(81), umbrella: true });
    expect(() => parseAdvice(text)).toThrow("longer");
  });
});

describe("ruleAdvice", () => {
  it("names the first wet day and counts them", () => {
    expect(ruleAdvice(days, 50)).toEqual({ advice: "11-25 포함 2일은 우산을 챙기세요.", umbrella: true });
  });
  it("says no umbrella when no day reaches the threshold", () => {
    expect(ruleAdvice(days, 80).umbrella).toBe(false);
  });
});

describe("buildMessages", () => {
  it("puts every day into the user message", () => {
    const [system, user] = buildMessages("Seoul", days);
    expect(system.role).toBe("system");
    expect(user.content.split("\n")).toHaveLength(4); // city + 3 days
    expect(user.content).toContain("2026-11-25: 5 to 9 C, rain 70%");
  });
});
