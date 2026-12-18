// Pure helpers that turn the four Redux lists into dashboard figures.
// Dates are "YYYY-MM-DD" strings, so they compare correctly as text.

const DAY = 24 * 60 * 60 * 1000;

export const toLiters = (value) => {
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export const isoDaysAgo = (days, from = new Date()) =>
  new Date(from.getTime() - days * DAY).toISOString().slice(0, 10);

const isValidDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value));

// Productions with a real date and a numeric amount, oldest first.
export const cleanProductions = (productions = []) =>
  productions
    .map((p) => ({ date: p.productionDate, liters: toLiters(p.milkAmount) }))
    .filter((p) => isValidDate(p.date) && p.liters !== null)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

const average = (values) =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;

// Average liters of the last `size` records, and the change against the
// `size` records before them (null when there is nothing to compare).
export const productionTrend = (productions, size = 7) => {
  const series = cleanProductions(productions);
  const current = series.slice(-size).map((p) => p.liters);
  const previous = series.slice(-size * 2, -size).map((p) => p.liters);
  const avg = average(current);
  const prevAvg = average(previous);
  return {
    average: Math.round(avg),
    change: previous.length && prevAvg ? ((avg - prevAvg) / prevAvg) * 100 : null,
    total: Math.round(current.reduce((sum, v) => sum + v, 0)),
  };
};

export const chartSeries = (productions, size = 30) =>
  cleanProductions(productions)
    .slice(-size)
    .map((p) => ({ ...p, label: p.date.slice(5).replace("-", "/") }));

export const breedSplit = (cows = []) => {
  const counts = {};
  cows.forEach((cow) => {
    const breed = (cow.race || "Unknown").trim();
    counts[breed] = (counts[breed] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
};

export const countSince = (items = [], dateKey, days, from = new Date()) => {
  const since = isoDaysAgo(days, from);
  return items.filter((item) => isValidDate(item[dateKey]) && item[dateKey] >= since).length;
};

// Latest events across modules, newest first.
export const recentActivity = ({ births = [], tests = [], productions = [] }, limit = 6) =>
  [
    ...births.map((b) => ({ type: "birth", date: b.birthDate, text: `Calf born to cow #${b.momNumber}` })),
    ...tests.map((t) => ({ type: "health", date: t.testDate, text: t.disease })),
    ...cleanProductions(productions).map((p) => ({
      type: "milk",
      date: p.date,
      text: `${p.liters.toLocaleString("en-US")} L collected`,
    })),
  ]
    .filter((event) => isValidDate(event.date))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, limit);
