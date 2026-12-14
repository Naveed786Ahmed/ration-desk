import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "@/app/page";

describe("Feature 4 report UI", () => {
  it("renders Monthly Report nav link and report section content", () => {
    const html = renderToStaticMarkup(createElement(Home));

    // nav link present
    expect(html).toContain('href="#report"');
    expect(html).toContain(">Report<");

    // report section present (click target / displayed section)
    expect(html).toContain('id="report"');
    expect(html).toContain("Monthly report");
    expect(html).toContain("Families served");
    expect(html).toContain("Area counts");
    expect(html).toContain("Stock used");
    expect(html).toContain("Eligible families not served");
    expect(html).toContain("Download CSV");
  });
});
