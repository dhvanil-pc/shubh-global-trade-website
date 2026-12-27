/** One line of a file for Excel or Google Sheets. */
const cell = (value: string) => {
  // A spreadsheet runs a text that starts with one of these as a formula. The apostrophe makes it plain text.
  // A phone number keeps its plus sign.
  const isFormula = /^[=+\-@\t\r]/.test(value) && !/^\+?[\d\s().-]+$/.test(value);
  const text = isFormula ? `'${value}` : value;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** The mark at the start tells Excel how to read Gujarati and Hindi letters. */
export const toCsv = (rows: string[][]) =>
  `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
