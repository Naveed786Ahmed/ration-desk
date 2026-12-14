import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SlipSummary } from "@/app/slip-summary";

describe("R21 - distribution slip UI (Task 12)", () => {
  it("renders latest slip with masked CNIC and key fields", () => {
    const html = renderToStaticMarkup(
      createElement(SlipSummary, {
        slip: "RD-2026-0001",
        familyName: "Amina Bibi",
        maskedCnic: "42101-*******-1",
        area: "Korangi",
        date: "2026-12-14",
        packageSize: "small",
        package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
      })
    );

    expect(html).toContain("RD-2026-0001");
    expect(html).toContain("Amina Bibi");
    expect(html).toContain("42101-*******-1");
    expect(html).not.toContain("42101-1234567-1");
    expect(html).toContain("Korangi");
    expect(html).toContain("2026-12-14");
    expect(html.toLowerCase()).toContain("small");
    expect(html).toContain("10");
    expect(html).toContain("kg");
    expect(html).toContain("litre");
  });
});
