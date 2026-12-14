import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, PACKAGE_REFERENCE } from "@/lib/ration-desk";
import type { Family, Item } from "@/lib/ration-desk";

function makeDesk() {
  return createRationDesk();
}

/** A complete saved family, used to check that stock and families travel together (P1, P2). */
const SAVED_FAMILY: Family = {
  name: "Amina Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Korangi",
  members: 3,
  income: 24001,
  status: "review",
};

/** The confirmed low-stock thresholds from R14, written out independently of the implementation. */
const THRESHOLDS: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

/** Makes a desk whose items sit exactly at their thresholds unless overridden. */
function deskWithStock(overrides: Partial<Record<Item, number>> = {}) {
  const desk = makeDesk();
  for (const item of ITEMS) {
    desk.addStock(item, overrides[item] ?? THRESHOLDS[item]);
  }
  return desk;
}

/** Finds the reference package that covers a family size, the way Feature 3 will (R13). */
function referenceFor(members: number) {
  return (Object.keys(PACKAGE_REFERENCE) as Array<keyof typeof PACKAGE_REFERENCE>).find((size) => {
    const reference = PACKAGE_REFERENCE[size];
    return members >= reference.minMembers && members <= reference.maxMembers;
  });
}

describe("R11 - five stock items and starting stock", () => {
  it("R11-a: a new desk has flour, rice, sugar, oil and daal with quantity 0", () => {
    const stock = makeDesk().getStock();

    expect(stock.flour).toBe(0);
    expect(stock.rice).toBe(0);
    expect(stock.sugar).toBe(0);
    expect(stock.oil).toBe(0);
    expect(stock.daal).toBe(0);
  });

  it("R11-c: stock has exactly the five items in the fixed order and no other item", () => {
    const stock = makeDesk().getStock();

    expect(Object.keys(stock)).toEqual([...ITEMS]);
  });

  it("R11-d: every item is exactly 0 before any addition", () => {
    const stock = makeDesk().getStock();

    expect(Object.values(stock)).toEqual([0, 0, 0, 0, 0]);
    for (const item of ITEMS) {
      expect(stock[item]).toBe(0);
    }
  });
});

describe("R12 - adding stock", () => {
  it("R12-a: adding 25 kg to flour at 0 kg succeeds and flour is 25 kg", () => {
    const desk = makeDesk();

    const result = desk.addStock("flour", 25);

    expect(result.ok).toBe(true);
    expect(desk.getStock().flour).toBe(25);
  });

  it("R12-b: adding 5 kg to flour at 25 kg succeeds and flour is 30 kg", () => {
    const desk = makeDesk();
    desk.addStock("flour", 25);

    const result = desk.addStock("flour", 5);

    expect(result.ok).toBe(true);
    expect(desk.getStock().flour).toBe(30);
  });

  it("R12-f: adding 1 kg to daal at 0 kg succeeds and daal is 1 kg", () => {
    const desk = makeDesk();

    const result = desk.addStock("daal", 1);

    expect(result.ok).toBe(true);
    expect(desk.getStock().daal).toBe(1);
  });

  it("R12-g: adding 10 litres to oil at 5 litres gives 15 litres and leaves the other items unchanged", () => {
    const desk = makeDesk();
    desk.addStock("oil", 5);

    const result = desk.addStock("oil", 10);

    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 15, daal: 0 });
  });

  it("R12-h: adding 10 under the name \"Flour\" succeeds and is saved under the canonical name flour", () => {
    const desk = makeDesk();

    const result = desk.addStock("Flour", 10);

    expect(result.ok).toBe(true);
    expect(desk.getStock().flour).toBe(10);
    expect(Object.keys(desk.getStock())).toEqual([...ITEMS]);
    expect(desk.getStock()).not.toHaveProperty("Flour");
  });

  it("R12-n: adding the largest safe integer to flour at 0 kg succeeds and keeps that quantity", () => {
    const desk = makeDesk();

    const result = desk.addStock("flour", Number.MAX_SAFE_INTEGER);

    expect(result.ok).toBe(true);
    expect(desk.getStock().flour).toBe(Number.MAX_SAFE_INTEGER);
  });
});

describe("R12 - refused additions", () => {
  it("R12-c: adding 0 to rice at 8 kg is refused with a clear message and rice is still 8 kg", () => {
    const desk = makeDesk();
    desk.addStock("rice", 8);

    const result = desk.addStock("rice", 0);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getStock().rice).toBe(8);
  });

  it("R12-d: adding -5 to rice at 8 kg is refused with a clear message and rice is still 8 kg", () => {
    const desk = makeDesk();
    desk.addStock("rice", 8);

    const result = desk.addStock("rice", -5);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getStock().rice).toBe(8);
  });

  it("R12-e: adding 2.5 to sugar at 3 kg is refused with a clear message and sugar is still 3 kg", () => {
    const desk = makeDesk();
    desk.addStock("sugar", 3);

    const result = desk.addStock("sugar", 2.5);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getStock().sugar).toBe(3);
  });

  it("R12-i: adding 10 to the unknown item ghee is refused and all five quantities are unchanged", () => {
    const desk = makeDesk();
    desk.addStock("flour", 10);

    const result = desk.addStock("ghee", 10);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getStock()).toEqual({ flour: 10, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-j: a blank, empty or non-numeric quantity is refused and all stock is unchanged", () => {
    const desk = makeDesk();
    desk.addStock("flour", 10);

    const blank = desk.addStock("flour", "" as unknown as number);
    const notANumber = desk.addStock("flour", Number.NaN);

    expect(blank.ok).toBe(false);
    expect(notANumber.ok).toBe(false);
    expect(desk.getStock()).toEqual({ flour: 10, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-k: a refused addition for one item leaves every item at the quantity it had before", () => {
    const desk = makeDesk();
    desk.addStock("flour", 10);
    desk.addStock("rice", 8);
    desk.addStock("sugar", 3);
    desk.addStock("oil", 4);
    desk.addStock("daal", 1);

    desk.addStock("rice", -5);

    expect(desk.getStock()).toEqual({ flour: 10, rice: 8, sugar: 3, oil: 4, daal: 1 });
  });

  it("R12-l: adding one more than the largest safe integer is refused and flour is still 10 kg", () => {
    const desk = makeDesk();
    desk.addStock("flour", 10);

    const result = desk.addStock("flour", Number.MAX_SAFE_INTEGER + 1);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-m: an addition that would push flour past the safe integer range is refused and flour is unchanged", () => {
    const desk = makeDesk();
    const start = Number.MAX_SAFE_INTEGER - 1;
    desk.addStock("flour", start);

    const result = desk.addStock("flour", 2);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getStock().flour).toBe(start);
  });
});

describe("R15 - stock never below zero", () => {
  it("R15-a: a refused addition leaves every quantity unchanged and none below 0", () => {
    const desk = makeDesk();
    desk.addStock("flour", 10);

    desk.addStock("rice", -5);

    const stock = desk.getStock();
    expect(stock).toEqual({ flour: 10, rice: 0, sugar: 0, oil: 0, daal: 0 });
    for (const item of ITEMS) {
      expect(stock[item]).toBeGreaterThanOrEqual(0);
    }
  });

  it("R15-b: adding 0 or a negative quantity to flour at 0 kg keeps flour at 0 kg and never negative", () => {
    const desk = makeDesk();

    desk.addStock("flour", 0);
    desk.addStock("flour", -5);

    const stock = desk.getStock();
    expect(stock.flour).toBe(0);
    expect(stock.flour).toBeGreaterThanOrEqual(0);
  });

  it("R15-c: adding 7 kg to rice at 4 kg gives 11 kg and reduces no other item", () => {
    const desk = makeDesk();
    desk.addStock("rice", 4);

    const result = desk.addStock("rice", 7);

    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 11, sugar: 0, oil: 0, daal: 0 });
  });

  it("R15-e: a sequence of valid and refused additions leaves every item at 0 or more", () => {
    const desk = makeDesk();

    desk.addStock("flour", 25);
    desk.addStock("rice", -5);
    desk.addStock("oil", 10);
    desk.addStock("sugar", 2.5);
    desk.addStock("daal", 1);
    desk.addStock("ghee", 5);

    const stock = desk.getStock();
    for (const item of ITEMS) {
      expect(stock[item]).toBeGreaterThanOrEqual(0);
    }
    expect(stock).toEqual({ flour: 25, rice: 0, sugar: 0, oil: 10, daal: 1 });
  });
});

describe("R13 - package quantities by family size", () => {
  it("R13-a: a family with 1 member gets the Small package quantities", () => {
    const size = referenceFor(1);

    expect(size).toBe("small");
    expect(PACKAGE_REFERENCE.small.quantities).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-b: a family with 4 members gets the Small package quantities", () => {
    const size = referenceFor(4);

    expect(size).toBe("small");
    expect(PACKAGE_REFERENCE.small.quantities).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-c: a family with 5 members gets the Large package quantities", () => {
    const size = referenceFor(5);

    expect(size).toBe("large");
    expect(PACKAGE_REFERENCE.large.quantities).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R13-d: a family with 20 members gets the Large package quantities", () => {
    const size = referenceFor(20);

    expect(size).toBe("large");
    expect(PACKAGE_REFERENCE.large.quantities).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R13-e: viewing stock or the package reference deducts no stock", () => {
    const desk = makeDesk();
    desk.addStock("flour", 30);
    desk.addStock("rice", 10);

    const before = desk.getStock();
    const size = referenceFor(1);
    const after = desk.getStock();

    expect(size).toBeDefined();
    expect(after).toEqual(before);
    expect(after).toEqual({ flour: 30, rice: 10, sugar: 0, oil: 0, daal: 0 });
  });
});

describe("R14 - low-stock thresholds", () => {
  it("R14-a: flour at 19 kg is reported as low", () => {
    const desk = deskWithStock({ flour: 19 });

    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-b: flour at exactly 20 kg is not reported as low", () => {
    const desk = deskWithStock();

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-c: rice at 9 kg is reported as low", () => {
    const desk = deskWithStock({ rice: 9 });

    expect(desk.getLowStockItems()).toEqual(["rice"]);
  });

  it("R14-d: rice at exactly 10 kg is not reported as low", () => {
    const desk = deskWithStock();

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-e: sugar at 3 kg is reported as low", () => {
    const desk = deskWithStock({ sugar: 3 });

    expect(desk.getLowStockItems()).toEqual(["sugar"]);
  });

  it("R14-f: sugar at exactly 4 kg is not reported as low", () => {
    const desk = deskWithStock();

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-g: oil at 3 litres is reported as low", () => {
    const desk = deskWithStock({ oil: 3 });

    expect(desk.getLowStockItems()).toEqual(["oil"]);
  });

  it("R14-h: oil at exactly 4 litres is not reported as low", () => {
    const desk = deskWithStock();

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-i: daal at 3 kg is reported as low", () => {
    const desk = deskWithStock({ daal: 3 });

    expect(desk.getLowStockItems()).toEqual(["daal"]);
  });

  it("R14-j: daal at exactly 4 kg is not reported as low", () => {
    const desk = deskWithStock();

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-k: a new desk with every item at 0 reports all five items as low", () => {
    const items = makeDesk().getLowStockItems();

    expect(items).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-l: with flour 19 kg and rice 9 kg the low items are exactly flour and rice in that order", () => {
    const desk = deskWithStock({ flour: 19, rice: 9 });

    expect(desk.getLowStockItems()).toEqual(["flour", "rice"]);
  });

  it("R14-m: adding 1 kg to flour at 19 kg makes flour 20 kg and no longer low", () => {
    const desk = deskWithStock({ flour: 19 });

    desk.addStock("flour", 1);

    expect(desk.getStock().flour).toBe(20);
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-n: adding 1 kg to flour at 18 kg leaves flour at 19 kg and still low", () => {
    const desk = deskWithStock({ flour: 18 });

    desk.addStock("flour", 1);

    expect(desk.getStock().flour).toBe(19);
    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });
});

describe("P1 - stock survives a browser refresh", () => {
  it("P1-a: flour 30 kg and rice 10 kg restore with the other items unchanged", () => {
    const desk = makeDesk();
    desk.addStock("flour", 30);
    desk.addStock("rice", 10);

    const restored = createRationDesk(desk.getData());

    expect(restored.getStock()).toEqual({ flour: 30, rice: 10, sugar: 0, oil: 0, daal: 0 });
  });

  it("P1-b: registered families and added stock are both present after a restore", () => {
    const desk = makeDesk();
    desk.registerFamily(SAVED_FAMILY);
    desk.addStock("flour", 30);

    const restored = createRationDesk(desk.getData());

    expect(restored.getStock().flour).toBe(30);
    expect(restored.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
  });

  it("P1-c: flour 19 kg restores and is shown as low", () => {
    const desk = deskWithStock({ flour: 19 });

    const restored = createRationDesk(desk.getData());

    expect(restored.getStock().flour).toBe(19);
    expect(restored.getLowStockItems()).toEqual(["flour"]);
  });

  it("P1-d: with no saved data every item starts at 0", () => {
    const stock = createRationDesk().getStock();

    expect(stock).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("P1-f: saved families without stock information restore with every item at 0", () => {
    const saved = { families: [SAVED_FAMILY] };

    const restored = createRationDesk(saved);

    expect(restored.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
    expect(restored.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("P1-g: flour 30 kg restored after a refresh accepts 5 kg more and becomes 35 kg", () => {
    const desk = makeDesk();
    desk.addStock("flour", 30);
    const restored = createRationDesk(desk.getData());

    restored.addStock("flour", 5);

    expect(restored.getStock().flour).toBe(35);
  });
});

describe("P1 - unreadable and malformed saved data", () => {
  it("P1-e: unreadable saved data starts an empty usable desk and a new addition still succeeds", () => {
    const unreadable: unknown[] = ["not a desk", null, 42, { families: "bad" }];

    for (const saved of unreadable) {
      const desk = createRationDesk(saved);

      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
      expect(desk.getFamily(SAVED_FAMILY.cnic)).toBeUndefined();
      expect(desk.addStock("flour", 5).ok).toBe(true);
      expect(desk.getStock().flour).toBe(5);
    }
  });

  it("P1-j: one malformed stock value restores as 0 while families and valid stock are kept", () => {
    const saved = {
      families: [SAVED_FAMILY],
      stock: { flour: -3, rice: 10, sugar: 4, oil: 4, daal: 4 },
    };

    const desk = createRationDesk(saved);

    expect(desk.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("P1-k: several invalid stock values each restore as 0 while valid stock and families are kept", () => {
    const saved = {
      families: [SAVED_FAMILY],
      stock: { flour: "bad", rice: 10, sugar: -1, oil: 4, daal: 4 },
    };

    const desk = createRationDesk(saved);

    expect(desk.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 10, sugar: 0, oil: 4, daal: 4 });
  });
});

describe("R15 - restoring saved stock", () => {
  it("R15-d: a saved quantity of -3 restores that item as 0 and keeps the other stock and families", () => {
    const saved = {
      families: [SAVED_FAMILY],
      stock: { flour: 10, rice: -3, sugar: 4, oil: 4, daal: 4 },
    };

    const desk = createRationDesk(saved);

    expect(desk.getStock()).toEqual({ flour: 10, rice: 0, sugar: 4, oil: 4, daal: 4 });
    expect(desk.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
  });
});

describe("P2 - Feature 1 stays unchanged", () => {
  it("P2-a: a family's details and status are unchanged after a stock action, refresh and restore", () => {
    const desk = makeDesk();
    desk.registerFamily(SAVED_FAMILY);
    const before = desk.getFamily(SAVED_FAMILY.cnic);

    desk.addStock("flour", 25);

    const data = desk.getData() as { families: Family[] };
    const restored = createRationDesk(data);

    expect(data.families).toEqual([SAVED_FAMILY]);
    expect(before).toEqual(SAVED_FAMILY);
    expect(restored.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
    expect(restored.getFamily(SAVED_FAMILY.cnic)?.cnic).toBe(SAVED_FAMILY.cnic);
    expect(restored.getStock().flour).toBe(25);
  });

  it("P2-b: the same CNIC is still refused after a refresh with families and stock saved", () => {
    const desk = makeDesk();
    desk.registerFamily(SAVED_FAMILY);
    desk.addStock("flour", 25);

    const restored = createRationDesk(desk.getData());
    const result = restored.registerFamily(SAVED_FAMILY);

    expect(result.ok).toBe(false);
    expect(restored.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
  });

  it("P2-d: income, members and eligibility status are exactly as before the stock action", () => {
    const desk = makeDesk();
    desk.registerFamily(SAVED_FAMILY);

    desk.addStock("flour", 25);

    expect(desk.getFamily(SAVED_FAMILY.cnic)).toEqual(SAVED_FAMILY);
    expect(desk.getFamily(SAVED_FAMILY.cnic)?.status).toBe("review");
  });
});
