import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StockSummary } from "@/app/stock-summary";
import type { Item } from "@/lib/ration-desk";

const FULL_STOCK: Record<Item, number> = {
  flour: 5,
  rice: 5,
  sugar: 5,
  oil: 5,
  daal: 5,
};

function render(stock: Record<Item, number>, lowItems: Item[]): string {
  return renderToStaticMarkup(createElement(StockSummary, { stock, lowItems }));
}

/** Returns the rendered row for one item, so a unit can be checked against that item. */
function rowFor(html: string, item: string): string {
  return html.split("<dt>").find((part) => part.startsWith(item)) ?? "";
}

describe("R11 - stock units on screen", () => {
  it("R11-b: flour, rice, sugar and daal show kg and oil shows litres", () => {
    const html = render(FULL_STOCK, []);

    expect(rowFor(html, "flour")).toContain("kg");
    expect(rowFor(html, "rice")).toContain("kg");
    expect(rowFor(html, "sugar")).toContain("kg");
    expect(rowFor(html, "daal")).toContain("kg");
    expect(rowFor(html, "oil")).toContain("litres");
    expect(rowFor(html, "oil")).not.toContain("kg");
  });
});

describe("R14 - low-stock warning on screen", () => {
  it("R14-o: a low-stock warning names each low item with its unit", () => {
    const html = render(FULL_STOCK, ["flour", "oil"]);

    expect(html).toMatch(/low stock/i);
    expect(html).toMatch(/flour\s*\(kg\)/i);
    expect(html).toMatch(/oil\s*\(litres\)/i);
  });

  it("R14-p: no low-stock warning is shown when no item is low", () => {
    const html = render(FULL_STOCK, []);

    expect(html).not.toMatch(/low stock/i);
  });
});
