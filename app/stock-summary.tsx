import { ITEMS } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

type StockSummaryProps = {
  stock: Record<Item, number>;
  lowItems: Item[];
};

/** The unit shown for each item; the rules stay in lib (R11). */
const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

/** Shows every stock item in the fixed order and warns about low items (R11, R14). */
export function StockSummary({ stock, lowItems }: StockSummaryProps) {
  return (
    <section className="rd-stock" aria-label="Stock inventory">
      <dl className="rd-stock-grid">
        {ITEMS.map((item) => {
          const isLow = lowItems.includes(item);

          return (
            <div
              key={item}
              className={isLow ? "rd-stock-card rd-stock-card--low" : "rd-stock-card"}
            >
              <dt>{item}</dt>
              <dd className="rd-stock-body">
                <span className="rd-stock-figure">
                  <span className="rd-stock-qty">{stock[item]}</span>
                  <span className="rd-stock-unit">{UNITS[item]}</span>
                </span>
                <span
                  className={
                    isLow
                      ? "rd-stock-state rd-stock-state--low"
                      : "rd-stock-state rd-stock-state--ok"
                  }
                >
                  {isLow ? "Low" : "In stock"}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      {lowItems.length > 0 && (
        <p className="rd-alert rd-alert--warning rd-stock-alert" role="alert">
          Low stock: {lowItems.map((item) => `${item} (${UNITS[item]})`).join(", ")}.
        </p>
      )}
    </section>
  );
}
