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

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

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
function restoreFamilies(saved: DeskData): Family[] {
  if (saved === null || typeof saved !== "object" || !("families" in saved)) {
    return [];
  }
  const data = saved as FamiliesData;
  return Array.isArray(data.families)
    ? data.families.map((family) => ({ ...family }))
    : [];
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families = restoreFamilies(saved);

  /** Checks whether a CNIC is already registered (R7). */
  function hasCnic(cnic: string): boolean {
    return families.some((family) => family.cnic === cnic);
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

    addStock(_item: string, _quantity: number): Result {
      throw new Error("Not built yet");
    },

    getStock(): Record<Item, number> {
      throw new Error("Not built yet");
    },

    getLowStockItems(): Item[] {
      throw new Error("Not built yet");
    },

    distribute(_cnic: string, _date: string): Result<{ slip: string; package: Record<Item, number> }> {
      throw new Error("Not built yet");
    },

    getMonthlyReport(_month: string): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      const data: FamiliesData = {
        families: families.map((family) => ({ ...family })),
      };
      return data;
    },
  };
}
