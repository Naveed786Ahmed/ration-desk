/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

export type PackageSize = "small" | "large";

export type Distribution = {
  slip: string;
  cnic: string;
  date: string;
  packageSize: PackageSize;
  package: Record<Item, number>;
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = {
  families: Family[];
  stock: Record<Item, number>;
  distributions: Distribution[];
};

/** A ration package: the family sizes it covers and its quantity of every item (R13). */
type PackageReference = {
  minMembers: number;
  maxMembers: number;
  quantities: Record<Item, number>;
};

/**
 * The fixed ration packages by family size (R13).
 * Small covers 1 to 4 members and Large covers 5 to 20; Feature 3 uses these when it distributes.
 */
export const PACKAGE_REFERENCE: Record<"small" | "large", PackageReference> = {
  small: {
    minMembers: 1,
    maxMembers: 4,
    quantities: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  },
  large: {
    minMembers: 5,
    maxMembers: 20,
    quantities: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
  },
};

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.split("-");
  if (parts.length !== 3) {
    return "*******";
  }
  return `${parts[0]}-*******-${parts[2]}`;
}

/** The saved shape used by the families part of the desk. */
type FamiliesData = { families: Family[] };

/** A refused action with a clear message (R10). */
function fail(message: string): Fail {
  return { ok: false, error: message };
}

/** Trims spaces around a name; a name that is empty or spaces only becomes null (R1). */
function normalizeName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed.length === 0 ? null : trimmed;
}

/** Checks the CNIC shape: 5 digits, dash, 7 digits, dash, 1 digit (R2). */
function isValidCnic(cnic: string): boolean {
  return /^\d{5}-\d{7}-\d$/.test(cnic);
}

/** Checks the phone shape: exactly 11 digits starting with 03 (R3). */
function isValidPhone(phone: string): boolean {
  return /^03\d{9}$/.test(phone);
}

/** Matches an area against the allowed list without case; returns its canonical spelling or null (R4). */
function matchArea(area: string): Area | null {
  const normalized = area.toLowerCase();
  return AREAS.find((allowed) => allowed.toLowerCase() === normalized) ?? null;
}

/** Matches a stock item against the five items without case; returns its canonical name or null (R12). */
function matchItem(item: string): Item | null {
  if (typeof item !== "string") {
    return null;
  }
  const normalized = item.toLowerCase();
  return ITEMS.find((known) => known === normalized) ?? null;
}

/** Checks an addition: a positive safe integer whose sum with the current stock stays safe (R12, R15). */
function isValidStockQuantity(quantity: number, currentStock: number): boolean {
  return (
    Number.isSafeInteger(quantity) &&
    quantity > 0 &&
    quantity <= Number.MAX_SAFE_INTEGER - currentStock
  );
}

/** An item is low only when its stock is strictly below this threshold (R14). */
const LOW_STOCK_THRESHOLDS: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

/** Checks family members: a whole number from 1 to 20 inclusive (R5). */
function isValidMembers(members: number): boolean {
  return Number.isInteger(members) && members >= 1 && members <= 20;
}

/** Checks income: a whole number of rupees, zero allowed, negative and decimal refused (R6). */
function isValidIncome(income: number): boolean {
  return Number.isInteger(income) && income >= 0;
}

/** Reads the exact income per person and decides the status; never rounds (R8). */
function calculateStatus(income: number, members: number): Status {
  const perPerson = income / members;
  if (perPerson <= 8000) {
    return "eligible";
  }
  if (perPerson <= 12000) {
    return "review";
  }
  return "not_eligible";
}

/** Reads families from saved data; returns an empty list when nothing usable was saved. */
function restoreFamilies(saved: unknown): Family[] {
  if (saved === null || typeof saved !== "object" || !("families" in saved)) {
    return [];
  }
  const data = saved as FamiliesData;
  return Array.isArray(data.families)
    ? data.families.map((family) => ({ ...family }))
    : [];
}

/** A new desk starts with every stock item at 0, in the fixed item order (R11). */
function emptyStock(): Record<Item, number> {
  const stock = {} as Record<Item, number>;
  for (const item of ITEMS) {
    stock[item] = 0;
  }
  return stock;
}

/** Reads stock from saved data; invalid, negative or missing items start at 0 (P1, R15). */
function restoreStock(saved: unknown): Record<Item, number> {
  const stock = emptyStock();
  if (saved === null || typeof saved !== "object" || !("stock" in saved)) {
    return stock;
  }
  const data = saved as { stock?: unknown };
  if (data.stock === null || typeof data.stock !== "object") {
    return stock;
  }
  const savedStock = data.stock as Partial<Record<Item, number>>;
  for (const item of ITEMS) {
    const value = savedStock[item];
    const usable =
      typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
    stock[item] = usable ? value : 0;
  }
  return stock;
}

function restoreDistributions(saved: unknown): Distribution[] {
  if (saved === null || typeof saved !== "object" || !("distributions" in saved)) {
    return [];
  }
  const data = saved as { distributions?: unknown };
  if (!Array.isArray(data.distributions)) {
    return [];
  }
  const out: Distribution[] = [];
  for (const entry of data.distributions) {
    if (entry === null || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    if (typeof e.slip !== "string") continue;
    const slipMatch = /^RD-(\d{4})-(\d{4,})$/.exec(e.slip);
    if (slipMatch === null) continue;
    if (typeof e.cnic !== "string" || !isValidCnic(e.cnic)) continue;
    if (typeof e.date !== "string") continue;
    if (e.packageSize !== "small" && e.packageSize !== "large") continue;
    const pkg = e.package;
    if (pkg === null || typeof pkg !== "object") continue;
    const p = pkg as Record<string, unknown>;
    let okPkg = true;
    const quantities: Record<Item, number> = {} as Record<Item, number>;
    for (const item of ITEMS) {
      const v = p[item];
      if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 0) {
        okPkg = false;
        break;
      }
      quantities[item] = v;
    }
    if (!okPkg) continue;
    out.push({
      slip: e.slip,
      cnic: e.cnic,
      date: e.date,
      packageSize: e.packageSize,
      package: quantities,
    });
  }
  return out;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: unknown): RationDesk {
  const families = restoreFamilies(saved);
  const stock = restoreStock(saved);
  const distributions = restoreDistributions(saved);

  /** Checks whether a CNIC is already registered (R7). */
  function hasCnic(cnic: string): boolean {
    return families.some((family) => family.cnic === cnic);
  }

  function isValidDistributionDate(date: string): boolean {
    if (typeof date !== "string") return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const [yStr, mStr, dStr] = date.split("-");
    const y = Number(yStr);
    const m = Number(mStr);
    const d = Number(dStr);
    if (!Number.isSafeInteger(y) || !Number.isSafeInteger(m) || !Number.isSafeInteger(d)) return false;
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }

  function monthOf(date: string): string {
    return date.slice(0, 7);
  }

  function packageFor(members: number): { size: PackageSize; quantities: Record<Item, number> } | null {
    if (members >= PACKAGE_REFERENCE.small.minMembers && members <= PACKAGE_REFERENCE.small.maxMembers) {
      return { size: "small", quantities: { ...PACKAGE_REFERENCE.small.quantities } };
    }
    if (members >= PACKAGE_REFERENCE.large.minMembers && members <= PACKAGE_REFERENCE.large.maxMembers) {
      return { size: "large", quantities: { ...PACKAGE_REFERENCE.large.quantities } };
    }
    return null;
  }

  function hasReceivedInMonth(cnic: string, month: string): boolean {
    return distributions.some((d) => d.cnic === cnic && monthOf(d.date) === month);
  }

  function nextSlipNumber(year: string): number {
    let maxNum = 0;
    const prefix = `RD-${year}-`;
    for (const d of distributions) {
      if (!d.slip.startsWith(prefix)) continue;
      const rest = d.slip.slice(prefix.length);
      if (!/^\d{4,}$/.test(rest)) continue;
      const n = Number(rest);
      if (Number.isSafeInteger(n) && n > maxNum) maxNum = n;
    }
    return maxNum + 1;
  }

  function formatSlip(year: string, num: number): string {
    const digits = num >= 10000 ? String(num) : String(num).padStart(4, "0");
    return `RD-${year}-${digits}`;
  }

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const name = normalizeName(input.name);
      if (name === null) {
        return fail("Please enter the head of family's name.");
      }

      if (!isValidCnic(input.cnic)) {
        return fail("Please enter a valid CNIC, for example 42101-1234567-1.");
      }

      if (!isValidPhone(input.phone)) {
        return fail("Please enter a valid phone number, for example 03001234567.");
      }

      const area = matchArea(input.area);
      if (area === null) {
        return fail("Please choose a valid area.");
      }

      if (!isValidMembers(input.members)) {
        return fail("Please enter family members as a whole number from 1 to 20.");
      }

      if (!isValidIncome(input.income)) {
        return fail("Please enter monthly income as a whole number of rupees, zero or more.");
      }

      if (hasCnic(input.cnic)) {
        return fail("This CNIC is already registered.");
      }

      const status = calculateStatus(input.income, input.members);
      families.push({ ...input, name, area, status });
      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      return families.find((family) => family.cnic === cnic);
    },

    addStock(item: string, quantity: number): Result {
      const matched = matchItem(item);
      if (matched === null) {
        return fail("Please choose one of the stock items: flour, rice, sugar, oil or daal.");
      }

      if (!isValidStockQuantity(quantity, stock[matched])) {
        return fail("Please enter the quantity as a whole number above 0.");
      }

      stock[matched] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => stock[item] < LOW_STOCK_THRESHOLDS[item]);
    },

    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      // 1. invalid date
      if (!isValidDistributionDate(date)) {
        return fail("Please enter a valid date in YYYY-MM-DD format.");
      }
      // 2. unregistered CNIC
      const family = families.find((f) => f.cnic === cnic);
      if (!family) {
        return fail("This CNIC is not registered.");
      }
      // 3. already received this month
      const month = monthOf(date);
      if (hasReceivedInMonth(cnic, month) || distributions.some((d) => d.cnic === cnic && monthOf(d.date) === month)) {
        return fail("This family has already received ration this month.");
      }
      // 4. eligibility
      if (family.status === "review") {
        return fail("This family is under review and cannot receive ration.");
      }
      if (family.status === "not_eligible") {
        return fail("This family is not eligible to receive ration.");
      }
      // 5. package + stock availability
      const pkg = packageFor(family.members);
      if (!pkg) {
        return fail("No package is available for this family size.");
      }
      for (const item of ITEMS) {
        if (stock[item] < pkg.quantities[item]) {
          return fail("Not enough stock to give the full package.");
        }
      }
      // compute slip only after all checks pass
      const year = date.slice(0, 4);
      const slipNum = nextSlipNumber(year);
      const slip = formatSlip(year, slipNum);
      // atomic deduction
      for (const item of ITEMS) {
        stock[item] -= pkg.quantities[item];
      }
      distributions.push({
        slip,
        cnic,
        date,
        packageSize: pkg.size,
        package: { ...pkg.quantities },
      });
      return { ok: true, slip, package: { ...pkg.quantities } };
    },

    getMonthlyReport(month: string): MonthlyReport {
      const byArea = {} as Record<Area, number>;
      for (const area of AREAS) {
        byArea[area] = 0;
      }
      const stockUsed = {} as Record<Item, number>;
      for (const item of ITEMS) {
        stockUsed[item] = 0;
      }

      const isValidMonth = typeof month === "string" && /^\d{4}-\d{2}$/.test(month);
      if (!isValidMonth) {
        const notServed = families
          .filter((family) => family.status === "eligible")
          .map((family) => family.cnic);
        return { familiesServed: 0, byArea, stockUsed, notServed };
      }

      const monthDistributions = distributions.filter((d) => monthOf(d.date) === month);
      const servedCnicSet = new Set<string>();
      for (const d of monthDistributions) {
        servedCnicSet.add(d.cnic);
        for (const item of ITEMS) {
          stockUsed[item] += d.package[item];
        }
      }

      const countedAreas = new Set<string>();
      for (const cnic of servedCnicSet) {
        if (countedAreas.has(cnic)) continue;
        const family = families.find((f) => f.cnic === cnic);
        if (family) {
          const area = AREAS.find((a) => a === family.area);
          if (area) {
            byArea[area] += 1;
          }
        }
        countedAreas.add(cnic);
      }

      const notServed = families
        .filter((family) => family.status === "eligible" && !servedCnicSet.has(family.cnic))
        .map((family) => family.cnic);

      return {
        familiesServed: servedCnicSet.size,
        byArea,
        stockUsed,
        notServed,
      };
    },

    getData(): DeskData {
      return {
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
        distributions: distributions.map((d) => ({ ...d, package: { ...d.package } })),
      };
    },
  };
}
