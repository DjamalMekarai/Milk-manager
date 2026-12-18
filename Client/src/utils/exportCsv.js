// Downloads list items as a CSV file that opens directly in Excel.
// `items` is what the pages already render: [[{ field, value }, ...], ...].

const escapeCell = (value) => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const toCsv = (items) => {
  if (!items.length) return "";
  const header = items[0].map((cell) => escapeCell(cell.field)).join(",");
  const rows = items.map((row) => row.map((cell) => escapeCell(cell.value)).join(","));
  return [header, ...rows].join("\r\n");
};

export const exportCsv = (name, items) => {
  // The BOM makes Excel read accents (Montbéliarde) correctly.
  const blob = new Blob(["\uFEFF" + toCsv(items)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
