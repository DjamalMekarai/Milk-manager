// Fills the four JSON files with realistic demo data, dated relative to today.
//   npm run seed
// WARNING: this replaces the current data in Server/data.

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const DAY = 24 * 60 * 60 * 1000;

// Small seeded random generator: the same demo data on every run.
let seed = 2024;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (list) => list[Math.floor(random() * list.length)];
const daysAgo = (days) => new Date(Date.now() - days * DAY).toISOString().slice(0, 10);

const write = (file, data) =>
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2) + "\n");

// Herd: 24 cows that joined over the last two years, newest first.
const cows = Array.from({ length: 24 }, (_, i) => ({
  number: String(1001 + i * 3),
  entryDate: daysAgo(720 - i * 29 - Math.floor(random() * 10)),
  race: random() < 0.6 ? "Holstein" : "Montbeliarde",
}))
  .reverse()
  .map((cow, i, list) => ({ id: list.length - i, ...cow }));

// Daily milk for the last 45 days: a slow rise with day-to-day noise.
const productions = Array.from({ length: 45 }, (_, i) => {
  const age = 44 - i;
  const liters = Math.round(1650 + i * 4.5 + (random() - 0.5) * 140);
  return { productionDate: daysAgo(age), milkAmount: liters };
})
  .reverse()
  .map((production, i, list) => ({ id: list.length - i, ...production }));

const mothers = cows.map((cow) => cow.number);
const births = [3, 11, 19, 27, 38, 52, 66, 81]
  .map((age) => ({ birthDate: daysAgo(age), momNumber: pick(mothers) }))
  .map((birth, i, list) => ({ id: list.length - i, ...birth }));

const findings = [
  "Routine check: healthy",
  "Routine check: healthy",
  "Mastitis (treated)",
  "Lameness",
  "Vaccination: brucellosis",
  "Milk fever",
  "Routine check: healthy",
];
const tests = [2, 6, 13, 21, 29, 37, 48, 63, 77]
  .map((age) => ({ testDate: daysAgo(age), disease: pick(findings) }))
  .map((test, i, list) => ({ id: list.length - i, ...test }));

write("cows.json", { lastCowIdentifier: cows.length, cowsList: cows });
write("milkProductions.json", { lastProductionIdentifier: productions.length, productionsList: productions });
write("births.json", { lastBirthIdentifier: births.length, birthsList: births });
write("medicalTests.json", { lastTestIdentifier: tests.length, testsList: tests });

console.log(
  `Seeded ${cows.length} cows, ${productions.length} days of milk, ${births.length} births and ${tests.length} medical reports.`
);
