// Every request goes to our own server: same origin, no key in this file.

export async function getForecast(cityId) {
  const res = await fetch(`/api/forecast?city=${cityId}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data; // { city, days }
}

export async function getAdvice(cityId) {
  const res = await fetch("/api/advice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ city: cityId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data; // { city, advice, umbrella, source }
}
