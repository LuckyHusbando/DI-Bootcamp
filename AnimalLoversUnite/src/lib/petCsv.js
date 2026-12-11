// Reading a listings spreadsheet: the CSV template's columns, a small CSV
// parser, and the mapping from spreadsheet cells to Pet records.

export const TEMPLATE_COLUMNS = [
  "name_en",
  "name_he",
  "species",
  "breed_en",
  "breed_he",
  "gender",
  "size",
  "age_years",
  "age_months",
  "availability",
  "status",
  "neighborhood_en",
  "neighborhood_he",
  "description_en",
  "description_he",
  "care_needs_en",
  "care_needs_he",
  "photo_url",
  "photo_file",
  "rescue_name_en",
  "rescue_name_he",
  "rescue_type",
  "rescue_phone",
  "rescue_whatsapp",
  "rescue_email",
  "good_with_kids",
  "vaccinated",
  "neutered",
];

export const MAX_ROWS = 300;

// Excel opens a UTF-8 CSV with Hebrew only when it starts with a BOM.
export function templateCsv() {
  return `\ufeff${TEMPLATE_COLUMNS.join(",")}\r\n`;
}

// Commas, semicolons and tabs are all common in exported sheets.
function detectDelimiter(text) {
  const header = text.split(/\r?\n/)[0] ?? "";
  const candidates = [",", ";", "\t"];
  return candidates.reduce((best, candidate) =>
    header.split(candidate).length > header.split(best).length ? candidate : best,
  );
}

export function parseCsv(text) {
  const delimiter = detectDelimiter(text);
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
}

const normalize = (header) => header.trim().toLowerCase().replace(/[\s_-]/g, "");
const HEADERS = new Map(TEMPLATE_COLUMNS.map((column) => [normalize(column), column]));

const SPECIES = ["dog", "cat"];
const AVAILABILITY = ["adoption", "fostering", "both"];
const STATUS = ["available", "in_foster", "adopted"];
const GENDERS = ["male", "female"];
const SIZES = ["small", "medium", "large"];
const RESCUE_TYPES = ["rescue", "municipal"];

const TRUTHY = ["yes", "y", "true", "1"];
const FALSY = ["no", "n", "false", "0"];

const clip = (value, max) => value.trim().slice(0, max);

function buildRow(cells, rowNumber) {
  const errors = [];
  const data = {};

  const required = (field) => {
    const value = cells[field] ?? "";
    if (!value) errors.push({ field, key: "import.err.required" });
    return value;
  };

  const oneOf = (field, allowed, { needed = false, fallback } = {}) => {
    const value = (cells[field] ?? "").toLowerCase();
    if (!value) {
      if (needed) errors.push({ field, key: "import.err.required" });
      else if (fallback) data[field] = fallback;
      return;
    }
    if (!allowed.includes(value)) {
      errors.push({ field, key: "import.err.value" });
      return;
    }
    data[field] = value;
  };

  const text = (field, max) => {
    const value = cells[field] ?? "";
    if (value) data[field] = clip(value, max);
  };

  const number = (field, max) => {
    const value = cells[field] ?? "";
    if (!value) return;
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > max) {
      errors.push({ field, key: "import.err.number" });
      return;
    }
    data[field] = parsed;
  };

  const bool = (field) => {
    const value = (cells[field] ?? "").toLowerCase();
    if (!value) return;
    if (TRUTHY.includes(value)) data[field] = true;
    else if (FALSY.includes(value)) data[field] = false;
    else errors.push({ field, key: "import.err.value" });
  };

  text("name_en", 40);
  text("name_he", 40);
  required("name_en");
  required("name_he");
  oneOf("species", SPECIES, { needed: true });
  oneOf("availability", AVAILABILITY, { needed: true });
  oneOf("status", STATUS, { fallback: "available" });
  oneOf("gender", GENDERS);
  oneOf("size", SIZES);
  oneOf("rescue_type", RESCUE_TYPES);
  text("breed_en", 60);
  text("breed_he", 60);
  text("neighborhood_en", 60);
  text("neighborhood_he", 60);
  text("description_en", 1200);
  text("description_he", 1200);
  text("care_needs_en", 600);
  text("care_needs_he", 600);
  text("rescue_name_en", 80);
  text("rescue_name_he", 80);
  text("rescue_phone", 30);
  text("rescue_whatsapp", 30);
  text("rescue_email", 120);
  text("photo_url", 600);
  number("age_years", 30);
  number("age_months", 11);
  bool("good_with_kids");
  bool("vaccinated");
  bool("neutered");

  const photoFile = (cells.photo_file ?? "").trim();
  if (!data.photo_url && !photoFile) {
    errors.push({ field: "photo", key: "import.err.photo" });
  }

  return { rowNumber, data, photoFile, errors };
}

// Turns the spreadsheet text into one entry per animal, with the problems
// found in each row so the admin can fix them before importing.
export function readPetRows(text) {
  const table = parseCsv(text);
  if (table.length < 2) return [];

  const headers = table[0].map((header) => HEADERS.get(normalize(header)) ?? null);

  return table.slice(1).map((cells, index) => {
    const byField = {};
    headers.forEach((field, position) => {
      if (field) byField[field] = cells[position] ?? "";
    });
    return buildRow(byField, index + 2);
  });
}