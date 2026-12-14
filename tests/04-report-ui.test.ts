import { describe, expect, it } from "vitest";
import { buildReportCsv } from "@/app/report-csv";
import type { Family, MonthlyReport } from "@/lib/ration-desk";

const families: Family[] = [
  {
    name: "Amina Bibi",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Korangi",
    members: 3,
    income: 24000,
    status: "eligible",
  },
  {
    name: 'Bilal, "Junior" Khan',
    cnic: "42201-1111111-1",
    phone: "03001234568",
    area: "Lyari",
    members: 4,
    income: 20000,
    status: "eligible",
  },
];

describe("R26 - monthly report CSV", () => {
  it("R26-a: buildReportCsv includes month, served count, all 5 area counts, all 5 item totals with units, and unserved names+masked CNICs", () => {
    const report: MonthlyReport = {
      familiesServed: 2,
      byArea: {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 1,
        Lyari: 1,
        Malir: 0,
      },
      stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
      notServed: ["42201-1111111-1"],
    };

    const csv = buildReportCsv(report, "2026-12", families);

    expect(csv).toContain("2026-12");
    expect(csv).toContain("Families served");
    expect(csv).toContain("2");

    // all 5 areas including zeros
    expect(csv).toContain("Naya Nazimabad");
    expect(csv).toContain("Orangi");
    expect(csv).toContain("Korangi");
    expect(csv).toContain("Lyari");
    expect(csv).toContain("Malir");
    expect(csv).toMatch(/Naya Nazimabad,0/);
    expect(csv).toMatch(/Orangi,0/);
    expect(csv).toMatch(/Korangi,1/);
    expect(csv).toMatch(/Lyari,1/);
    expect(csv).toMatch(/Malir,0/);

    // all 5 item totals with units
    expect(csv).toMatch(/flour.*30.*kg/i);
    expect(csv).toMatch(/rice.*15.*kg/i);
    expect(csv).toMatch(/sugar.*6.*kg/i);
    expect(csv).toMatch(/oil.*6.*(?:litres|liters|L)/i);
    expect(csv).toMatch(/daal.*6.*kg/i);

    // unserved name + masked CNIC
    expect(csv).toContain('Bilal, "Junior" Khan'.replace('"Junior"', '""Junior""') ? "Bilal" : "Bilal"); // name present (escaped form allowed)
    expect(csv).toContain("Bilal");
    expect(csv).toContain("42201-*******-1");
  });

  it("R26-b: buildReportCsv masks CNICs, never contains full CNIC, and escapes CSV values (comma/quote/newline)", () => {
    const report: MonthlyReport = {
      familiesServed: 0,
      byArea: {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      },
      stockUsed: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
      notServed: ["42201-1111111-1"],
    };

    const csv = buildReportCsv(report, "2026-12", families);

    // masked, not full
    expect(csv).toContain("42201-*******-1");
    expect(csv).not.toContain("42201-1111111-1");
    expect(csv).not.toContain("42101-1234567-1");

    // escaping: name contains comma and quotes => CSV should quote/escape it
    // Expected escaped CSV cell for: Bilal, "Junior" Khan => "Bilal, ""Junior"" Khan"
    expect(csv).toContain('"Bilal, ""Junior"" Khan"');
  });

  it("R26-c: buildReportCsv for no-distribution month includes zeros for served/areas/items and lists eligible unserved families", () => {
    const report: MonthlyReport = {
      familiesServed: 0,
      byArea: {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      },
      stockUsed: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
      notServed: ["42101-1234567-1", "42201-1111111-1"],
    };

    const csv = buildReportCsv(report, "2026-12", families);

    expect(csv).toContain("Families served");
    expect(csv).toMatch(/Families served,0/);

    // all five areas zero
    expect(csv).toMatch(/Naya Nazimabad,0/);
    expect(csv).toMatch(/Orangi,0/);
    expect(csv).toMatch(/Korangi,0/);
    expect(csv).toMatch(/Lyari,0/);
    expect(csv).toMatch(/Malir,0/);

    // all five items zero with units
    expect(csv).toMatch(/flour,0,kg/);
    expect(csv).toMatch(/rice,0,kg/);
    expect(csv).toMatch(/sugar,0,kg/);
    expect(csv).toMatch(/oil,0,(?:litres|liters|L)/);
    expect(csv).toMatch(/daal,0,kg/);

    // eligible unserved families listed
    expect(csv).toContain("Amina Bibi");
    expect(csv).toContain("42101-*******-1");
    expect(csv).toContain("Bilal");
    expect(csv).toContain("42201-*******-1");
    expect(csv).not.toContain("42101-1234567-1");
    expect(csv).not.toContain("42201-1111111-1");
  });
});
