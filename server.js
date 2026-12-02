import express from "express";
import { getDaily } from "./openMeteo.js";
import { toDays } from "./public/logic.js";
import { chat } from "./llm.js";
import { buildMessages, parseAdvice, ruleAdvice } from "./advice.js";

const app = express();
const port = process.env.PORT ?? 3000;

for (const name of ["LLM_BASE_URL", "LLM_MODEL", "LLM_API_KEY"]) {
  if (!process.env[name]) {
    console.error(`${name} is not set. Copy .env.example to .env.`);
    process.exit(1);
  }
}

const CITIES = {
  seoul: { name: "Seoul", lat: 37.566, lon: 126.9784 },
  busan: { name: "Busan", lat: 35.1017, lon: 129.03 },
  jeju: { name: "Jeju", lat: 33.5097, lon: 126.5219 },
};

app.use(express.static("public"));
app.use(express.json());

// GET /api/forecast?city=seoul
app.get("/api/forecast", async (req, res) => {
  if (!Object.hasOwn(CITIES, req.query.city ?? "")) {
    return res.status(400).json({ error: `Unknown city: ${req.query.city}` });
  }
  const city = CITIES[req.query.city];
  try {
    const days = toDays(await getDaily(city));
    res.json({ city: city.name, days });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// POST /api/advice  { "city": "seoul" }
// The page never talks to the LLM. It asks us, and we hold the key.
app.post("/api/advice", async (req, res) => {
  const id = req.body?.city;
  if (typeof id !== "string" || !Object.hasOwn(CITIES, id)) {
    return res.status(400).json({ error: `Unknown city: ${id}` });
  }
  const city = CITIES[id];

  let days;
  try {
    days = toDays(await getDaily(city));
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }

  try {
    const text = await chat(buildMessages(city.name, days), { json: true });
    res.json({ city: city.name, ...parseAdvice(text), source: "llm" });
  } catch (err) {
    // The LLM is down, slow, over its limit, or answered in the wrong shape.
    // The feature still works: fall back to a plain rule.
    console.error("advice fallback:", err.message);
    res.json({ city: city.name, ...ruleAdvice(days), source: "rule" });
  }
});

app.listen(port, (error) => {
  if (error) throw error; // e.g. the port is already in use
  console.log(`Listening on http://localhost:${port}`);
});
