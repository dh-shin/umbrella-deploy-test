import { getForecast, getAdvice } from "./api.js";
import { needsUmbrella, summarize } from "./logic.js";

const form = document.querySelector("#check-form");
const citySelect = document.querySelector("#city");
const thresholdInput = document.querySelector("#threshold");
const statusEl = document.querySelector("#status");
const summaryEl = document.querySelector("#summary");
const adviceEl = document.querySelector("#advice");
const rowsEl = document.querySelector("#rows");

// All the data the screen shows. render() draws the page from it.
const state = { city: null, days: [], threshold: Number(thresholdInput.value), advice: null };

function dayRow(day) {
  const tr = document.createElement("tr");
  for (const text of [day.date.slice(5), `${day.min}°`, `${day.max}°`, `${day.rain}%`]) {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
  }
  if (needsUmbrella(day, state.threshold)) tr.classList.add("wet");
  return tr;
}

function render() {
  summaryEl.textContent = state.city
    ? `${state.city}: ${summarize(state.days, state.threshold)}.`
    : "";
  // Text written by a model: treat it like text from a stranger. Never innerHTML.
  adviceEl.textContent = state.advice
    ? `${state.advice.advice} (${state.advice.source})`
    : "";
  rowsEl.replaceChildren(...state.days.map(dayRow));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusEl.textContent = "Loading...";
  statusEl.classList.remove("error");
  state.advice = null;
  try {
    const { city, days } = await getForecast(citySelect.value);
    state.city = city;
    state.days = days;
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent = `Could not load the forecast (${err.message}).`;
    statusEl.classList.add("error");
    render();
    return;
  }
  render(); // the table first: the advice takes a few seconds

  adviceEl.textContent = "Asking for advice...";
  try {
    state.advice = await getAdvice(citySelect.value);
  } catch {
    state.advice = null; // the table is still useful without it
  }
  render();
});

thresholdInput.addEventListener("input", () => {
  state.threshold = Number(thresholdInput.value);
  render();
});

render();
