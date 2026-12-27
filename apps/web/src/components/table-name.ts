/** "Table 7" for a number, or just the name for a table called "Garden Patio". */
export const tableName = (label: string, word: "Table" | "table" = "Table") =>
  /^[a-z]{0,2}\d+[a-z]?$/i.test(label) ? `${word} ${label}` : label;
