// Request validation for the create (POST) and update (PATCH) routes.
// Each rule checks one field and returns its cleaned value, so the
// controllers always receive trimmed text, real dates and numeric liters.

const BREEDS = ["Holstein", "Montbeliarde"];

const isRealDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const today = () => new Date().toISOString().slice(0, 10);

const rules = {
  date: (label) => (value) => {
    const text = String(value ?? "").trim();
    if (!isRealDate(text)) throw new Error(`${label} must be a valid date (YYYY-MM-DD)`);
    if (text > today()) throw new Error(`${label} cannot be in the future`);
    return text;
  },
  text: (label, max = 80) => (value) => {
    const text = String(value ?? "").trim();
    if (!text) throw new Error(`${label} is required`);
    if (text.length > max) throw new Error(`${label} must be at most ${max} characters`);
    return text;
  },
  oneOf: (label, options) => (value) => {
    const text = String(value ?? "").trim();
    if (!options.includes(text)) throw new Error(`${label} must be one of: ${options.join(", ")}`);
    return text;
  },
  liters: (label) => (value) => {
    const liters = Number(String(value ?? "").trim().replace(",", "."));
    if (!Number.isFinite(liters) || liters <= 0) throw new Error(`${label} must be a positive number of liters`);
    if (liters > 100000) throw new Error(`${label} looks too large (max 100,000 L)`);
    return Math.round(liters * 10) / 10;
  },
};

const validate = (schema) => (req, res, next) => {
  try {
    const clean = {};
    for (const [field, check] of Object.entries(schema)) {
      clean[field] = check(req.body?.[field]);
    }
    req.body = clean;
    next();
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  validateCow: validate({
    number: rules.text("Cow ID", 20),
    entryDate: rules.date("Entry date"),
    race: rules.oneOf("Breed", BREEDS),
  }),
  validateTest: validate({
    testDate: rules.date("Examination date"),
    disease: rules.text("Disease name", 120),
  }),
  validateBirth: validate({
    birthDate: rules.date("Birth date"),
    momNumber: rules.text("Mother cow number", 20),
  }),
  validateProduction: validate({
    productionDate: rules.date("Production date"),
    milkAmount: rules.liters("Milk amount"),
  }),
};
