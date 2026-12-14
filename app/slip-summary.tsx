import { ITEMS } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

export type SlipSummaryProps = {
  slip: string;
  familyName: string;
  maskedCnic: string;
  area: string;
  date: string;
  packageSize: "small" | "large";
  package: Record<Item, number>;
};

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

export function SlipSummary({
  slip,
  familyName,
  maskedCnic,
  area,
  date,
  packageSize,
  package: pkg,
}: SlipSummaryProps) {
  return (
    <section className="rd-slip" aria-label="Latest distribution slip">
      <div className="rd-slip-head">
        <div>
          <p className="rd-slip-kicker">Ration Desk</p>
          <h3 className="rd-slip-title">Distribution slip</h3>
        </div>
        <div className="rd-slip-meta">
          <div className="rd-slip-meta-row">
            <span className="rd-slip-meta-label">Slip number</span>
            <span className="rd-slip-meta-value rd-mono">{slip}</span>
          </div>
          <div className="rd-slip-meta-row">
            <span className="rd-slip-meta-label">Date</span>
            <span className="rd-slip-meta-value">{date}</span>
          </div>
          <div className="rd-slip-meta-row">
            <span className="rd-slip-meta-label">Package</span>
            <span className="rd-slip-meta-value">{packageSize === "small" ? "Small" : "Large"}</span>
          </div>
        </div>
      </div>

      <div className="rd-slip-family">
        <h4 className="rd-slip-subtitle">Family information</h4>
        <dl className="rd-slip-family-grid">
          <div className="rd-slip-family-item">
            <dt>Family name</dt>
            <dd>{familyName}</dd>
          </div>
          <div className="rd-slip-family-item">
            <dt>CNIC</dt>
            <dd className="rd-mono">{maskedCnic}</dd>
          </div>
          <div className="rd-slip-family-item">
            <dt>Area</dt>
            <dd>{area}</dd>
          </div>
        </dl>
      </div>

      <div className="rd-slip-items">
        <h4 className="rd-slip-subtitle">Ration items</h4>
        <table className="rd-slip-table">
          <caption className="rd-visually-hidden">Ration items and quantities</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="rd-slip-qty-col">
                Quantity
              </th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => (
              <tr key={item}>
                <td>{item}</td>
                <td className="rd-slip-qty-col">
                  {pkg[item]} {UNITS[item]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
