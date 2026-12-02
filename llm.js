// The only file that knows how to talk to the LLM provider.
// Provider, model and key come from the environment (.env).

export async function chat(messages, { json = false, timeoutMs = 20000 } = {}) {
  const body = { model: process.env.LLM_MODEL, messages };
  if (json) body.response_format = { type: "json_object" };
  // EXAONE thinks at "max" effort by default and often takes more than 20 s.
  // Only sent when set, because other providers may reject the field.
  if (process.env.LLM_REASONING_EFFORT) body.reasoning_effort = process.env.LLM_REASONING_EFFORT;

  const res = await fetch(`${process.env.LLM_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.LLM_API_KEY}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs), // give up instead of hanging
  });

  if (!res.ok) throw new Error(`LLM: HTTP ${res.status}`);
  const data = await res.json();
  return data.choices[0].message.content;
}
