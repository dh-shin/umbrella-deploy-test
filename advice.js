// Pure functions around the LLM call: no fetch, no process.env.
// What we send, how we check the answer, and what we say without it.

import { needsUmbrella } from "./public/logic.js";

const MAX_LENGTH = 80;

// days -> the messages we send
export function buildMessages(cityName, days) {
  const lines = days.map(
    (day) => `${day.date}: ${day.min} to ${day.max} C, rain ${day.rain}%`,
  );
  return [
    {
      role: "system",
      content:
        "You give short weather advice for the coming week. " +
        'Reply with JSON only: {"advice": string, "umbrella": boolean}. ' +
        `advice is one Korean sentence, at most ${MAX_LENGTH} characters. ` +
        "umbrella is true if the user should carry one this week.",
    },
    { role: "user", content: `${cityName}\n${lines.join("\n")}` },
  ];
}

// the model's text -> { advice, umbrella }, or an Error
export function parseAdvice(text) {
  const data = JSON.parse(text); // throws on anything that is not JSON
  if (typeof data.advice !== "string" || data.advice.trim() === "") {
    throw new Error("advice: not a non-empty string");
  }
  if (data.advice.length > MAX_LENGTH) {
    throw new Error(`advice: longer than ${MAX_LENGTH} characters`);
  }
  if (typeof data.umbrella !== "boolean") {
    throw new Error("umbrella: not a boolean");
  }
  return { advice: data.advice.trim(), umbrella: data.umbrella };
}

// No LLM: the same shape from a plain rule
export function ruleAdvice(days, threshold = 50) {
  const wet = days.filter((day) => needsUmbrella(day, threshold));
  if (wet.length === 0) {
    return { advice: "이번 주는 비 소식이 거의 없습니다.", umbrella: false };
  }
  const first = wet[0].date.slice(5);
  return {
    advice: `${first} 포함 ${wet.length}일은 우산을 챙기세요.`,
    umbrella: true,
  };
}
