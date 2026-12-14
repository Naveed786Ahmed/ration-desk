import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ReportFamilyLists, getServedFamiliesForMonth } from "@/app/report-family-lists";
import type { Distribution, Family } from "@/lib/ration-desk";

const families: Family[] = [
  { name: "Amina Bibi", cnic: "42101-1234567-1", phone: "03001234567", area: "Korangi", members: 3, income: 24000, status: "eligible" },
  { name: "Bilal Khan", cnic: "42201-1111111-1", phone: "03001234568", area: "Lyari", members: 4, income: 20000, status: "eligible" },
  { name: "Sana Ali", cnic: "42301-2222222-2", phone: "03001234569", area: "Malir", members: 5, income: 15000, status: "eligible" },
];

describe("Monthly report family lists UI", () => {
  it("renders served and eligible-not-served lists with masked CNICs and no duplicates", () => {
    const servedFamilies = [
      { cnic: "42101-1234567-1", name: "Amina Bibi" },
      { cnic: "42201-1111111-1", name: "Bilal Khan" },
    ];
    const unservedFamilies = [{ cnic: "42301-2222222-2", name: "Sana Ali" }];

    const html = renderToStaticMarkup(createElement(ReportFamilyLists, { servedFamilies, unservedFamilies }));

    expect(html).toContain("Families who received ration");
    expect(html).toContain("Eligible families not served");
    expect(html).toContain("Amina Bibi");
    expect(html).toContain("42101-*******-1");
    expect(html).toContain("Bilal Khan");
    expect(html).toContain("42201-*******-1");
    expect(html).toContain("Sana Ali");
    expect(html).toContain("42301-*******-2");

    // no full CNICs
    expect(html).not.toContain("42101-1234567-1");
    expect(html).not.toContain("42201-1111111-1");
    expect(html).not.toContain("42301-2222222-2");

    // no duplicates in served list
    expect(html.match(/Amina Bibi/g)?.length).toBe(1);
    expect(html.match(/42101-\*{7}-1/g)?.length).toBe(1);
  });

  it("updates served list by selected month and dedupes duplicate distribution records", () => {
    const distributions: Distribution[] = [
      { slip: "RD-2026-0001", cnic: "42101-1234567-1", date: "2026-12-05", packageSize: "small", package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } },
      { slip: "RD-2026-0002", cnic: "42101-1234567-1", date: "2026-12-20", packageSize: "small", package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }, // duplicate same month
      { slip: "RD-2026-0003", cnic: "42201-1111111-1", date: "2026-11-10", packageSize: "small", package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } },
    ];

    const dec = getServedFamiliesForMonth(distributions, families, "2026-12");
    const nov = getServedFamiliesForMonth(distributions, families, "2026-11");

    expect(dec).toEqual([{ cnic: "42101-1234567-1", name: "Amina Bibi" }]); // deduped
    expect(nov).toEqual([{ cnic: "42201-1111111-1", name: "Bilal Khan" }]);
  });
});
