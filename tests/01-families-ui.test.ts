import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FamilySummary } from "@/app/family-summary";
import type { Family } from "@/lib/ration-desk";

describe("R9 - CNIC masking on screen", () => {
  it("R9-b: renders only the masked CNIC and never the full CNIC", () => {
    const family: Family = {
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Korangi",
      members: 3,
      income: 24001,
      status: "review",
    };

    const html = renderToStaticMarkup(createElement(FamilySummary, { family }));

    expect(html).toContain("42101-*******-1");
    expect(html).not.toContain("42101-1234567-1");
  });
});
