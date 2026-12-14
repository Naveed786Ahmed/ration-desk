import { AREAS, ITEMS, maskCnic } from "@/lib/ration-desk";
import type { Family, MonthlyReport } from "@/lib/ration-desk";

const ITEM_UNITS: Record<(typeof ITEMS)[number], string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function csvEscape(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function row(values: Array<string | number>): string {
  return values.map(csvEscape).join(",");
}

export function buildReportCsv(
  report: MonthlyReport,
  month: string,
  families: Family[],
): string {
  const lines: string[] = [];

  lines.push(row(["Monthly report"]));
  lines.push(row(["Month", month]));
  lines.push(row(["Families served", report.familiesServed]));
  lines.push("");

  lines.push(row(["Area", "Families served"]));
  for (const area of AREAS) {
    lines.push(row([area, report.byArea[area] ?? 0]));
  }
  lines.push("");

  lines.push(row(["Item", "Quantity used", "Unit"]));
  for (const item of ITEMS) {
    lines.push(row([item, report.stockUsed[item] ?? 0, ITEM_UNITS[item]]));
  }
  lines.push("");

  lines.push(row(["Eligible families not served"]));
  lines.push(row(["Name", "CNIC"]));
  if (report.notServed.length === 0) {
    lines.push(row(["None", ""]));
  } else {
    for (const cnic of report.notServed) {
      const family = families.find((f) => f.cnic === cnic);
      const name = family?.name ?? "Unknown";
      lines.push(row([name, maskCnic(cnic)]));
    }
  }

  return lines.join("\n");
}
