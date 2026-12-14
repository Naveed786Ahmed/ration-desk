import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";

function validFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Amina Bibi",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Korangi",
    members: 3,
    income: 24000,
    ...overrides,
  };
}

function makeDesk() {
  return createRationDesk();
}

function addSmallStock(desk: ReturnType<typeof createRationDesk>, times = 1) {
  desk.addStock("flour", 10 * times);
  desk.addStock("rice", 5 * times);
  desk.addStock("sugar", 2 * times);
  desk.addStock("oil", 2 * times);
  desk.addStock("daal", 2 * times);
}

function addLargeStock(desk: ReturnType<typeof createRationDesk>, times = 1) {
  desk.addStock("flour", 20 * times);
  desk.addStock("rice", 10 * times);
  desk.addStock("sugar", 4 * times);
  desk.addStock("oil", 4 * times);
  desk.addStock("daal", 4 * times);
}

describe("R22 - families served in a month", () => {
  it("R22-a: counts unique families served in selected month only", () => {
    const desk = makeDesk();
    addSmallStock(desk, 3);

    const amina = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", area: "Korangi", members: 3 });
    const bilal = validFamily({ name: "Bilal Khan", cnic: "42201-1111111-1", area: "Lyari", members: 3 });
    const sana = validFamily({ name: "Sana Ali", cnic: "42301-2222222-2", area: "Malir", members: 3 });

    expect(desk.registerFamily(amina).ok).toBe(true);
    expect(desk.registerFamily(bilal).ok).toBe(true);
    expect(desk.registerFamily(sana).ok).toBe(true);

    expect(desk.distribute(amina.cnic, "2026-12-05").ok).toBe(true);
    expect(desk.distribute(bilal.cnic, "2026-12-20").ok).toBe(true);
    expect(desk.distribute(sana.cnic, "2027-01-03").ok).toBe(true); // different month

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(2);
  });

  it("R22-b: defensive duplicate-history counts same family once", () => {
    const saved = {
      families: [
        {
          name: "Amina Bibi",
          cnic: "42101-1234567-1",
          phone: "03001234567",
          area: "Korangi",
          members: 3,
          income: 24000,
          status: "eligible" as const,
        },
      ],
      stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
      distributions: [
        {
          slip: "RD-2026-0001",
          cnic: "42101-1234567-1",
          date: "2026-12-05",
          packageSize: "small" as const,
          package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
        },
        {
          slip: "RD-2026-0002",
          cnic: "42101-1234567-1",
          date: "2026-12-20",
          packageSize: "small" as const,
          package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
        },
      ],
    };

    const desk = createRationDesk(saved);
    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(1);
  });

  it("R22-c: month with no distributions returns zero served", () => {
    const desk = makeDesk();
    addSmallStock(desk, 1);

    const amina = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", area: "Korangi" });
    expect(desk.registerFamily(amina).ok).toBe(true);
    expect(desk.distribute(amina.cnic, "2026-11-10").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(0);
  });
});

describe("R23 - area counts", () => {
  it("R23-a: returns counts for all areas with zeros", () => {
    const desk = makeDesk();
    addSmallStock(desk, 2);

    const korangi = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", area: "Korangi" });
    const lyari = validFamily({ name: "Bilal Khan", cnic: "42201-1111111-1", area: "Lyari" });
    expect(desk.registerFamily(korangi).ok).toBe(true);
    expect(desk.registerFamily(lyari).ok).toBe(true);

    expect(desk.distribute(korangi.cnic, "2026-12-05").ok).toBe(true);
    expect(desk.distribute(lyari.cnic, "2026-12-06").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 1,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R23-b: no distributions returns all area zeros and all five areas present", () => {
    const desk = makeDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
    expect(Object.keys(report.byArea)).toEqual(["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"]);
  });

  it("R23-c: counts multiple families in same area", () => {
    const desk = makeDesk();
    addSmallStock(desk, 2);

    const a = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", area: "Korangi" });
    const b = validFamily({ name: "Bilal Khan", cnic: "42201-1111111-1", area: "Korangi" });
    expect(desk.registerFamily(a).ok).toBe(true);
    expect(desk.registerFamily(b).ok).toBe(true);

    expect(desk.distribute(a.cnic, "2026-12-05").ok).toBe(true);
    expect(desk.distribute(b.cnic, "2026-12-06").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea.Korangi).toBe(2);
    expect(report.byArea["Naya Nazimabad"]).toBe(0);
    expect(report.byArea.Orangi).toBe(0);
    expect(report.byArea.Lyari).toBe(0);
    expect(report.byArea.Malir).toBe(0);
  });
});

describe("R24 - stock used", () => {
  it("R24-a: sums one small package quantities", () => {
    const desk = makeDesk();
    addSmallStock(desk, 1);

    const amina = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", members: 3, area: "Korangi" });
    expect(desk.registerFamily(amina).ok).toBe(true);
    expect(desk.distribute(amina.cnic, "2026-12-05").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R24-b: sums multiple distributions item totals", () => {
    const desk = makeDesk();
    addSmallStock(desk, 1);
    addLargeStock(desk, 1);

    const smallFamily = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", members: 3, area: "Korangi" });
    const largeFamily = validFamily({ name: "Bilal Khan", cnic: "42201-1111111-1", members: 6, area: "Lyari" });
    expect(desk.registerFamily(smallFamily).ok).toBe(true);
    expect(desk.registerFamily(largeFamily).ok).toBe(true);

    expect(desk.distribute(smallFamily.cnic, "2026-12-05").ok).toBe(true);
    expect(desk.distribute(largeFamily.cnic, "2026-12-06").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 });
  });

  it("R24-c: no distributions returns all item zeros and all five items present", () => {
    const desk = makeDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    expect(Object.keys(report.stockUsed)).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });
});

describe("R25 - eligible families not served", () => {
  it("R25-a: notServed lists eligible unserved CNICs in registration order", () => {
    const desk = makeDesk();
    addSmallStock(desk, 1);

    const amina = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", area: "Korangi" });
    const bilal = validFamily({ name: "Bilal Khan", cnic: "42201-1111111-1", area: "Lyari" });
    expect(desk.registerFamily(amina).ok).toBe(true);
    expect(desk.registerFamily(bilal).ok).toBe(true);

    expect(desk.distribute(amina.cnic, "2026-12-05").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42201-1111111-1"]);
  });

  it("R25-b: excludes review and not-eligible families", () => {
    const desk = makeDesk();

    const eligible = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", income: 24000, members: 3 }); // 8000 eligible
    const review = validFamily({ name: "Bilal Khan", cnic: "42201-1111111-1", income: 30000, members: 3 }); // 10000 review
    const notEligible = validFamily({ name: "Sana Ali", cnic: "42301-2222222-2", income: 45000, members: 3 }); // 15000 not eligible

    expect(desk.registerFamily(eligible).ok).toBe(true);
    expect(desk.registerFamily(review).ok).toBe(true);
    expect(desk.registerFamily(notEligible).ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42101-1234567-1"]);
  });

  it("R25-c: no distributions lists all eligible families in registration order", () => {
    const desk = makeDesk();

    const a = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", income: 0, members: 4 }); // eligible
    const b = validFamily({ name: "Bilal Khan", cnic: "42201-1111111-1", income: 16000, members: 2 }); // eligible (8000)
    const c = validFamily({ name: "Sana Ali", cnic: "42301-2222222-2", income: 30000, members: 3 }); // review

    expect(desk.registerFamily(a).ok).toBe(true);
    expect(desk.registerFamily(b).ok).toBe(true);
    expect(desk.registerFamily(c).ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42101-1234567-1", "42201-1111111-1"]);
  });

  it("R25-d: family served in another month is unserved for selected month", () => {
    const desk = makeDesk();
    addSmallStock(desk, 1);

    const amina = validFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", area: "Korangi" });
    expect(desk.registerFamily(amina).ok).toBe(true);
    expect(desk.distribute(amina.cnic, "2026-11-30").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42101-1234567-1"]);
    expect(report.familiesServed).toBe(0);
  });
});
