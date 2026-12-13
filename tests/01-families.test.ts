import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";

function validFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Amina Bibi",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Korangi",
    members: 3,
    income: 24001,
    ...overrides,
  };
}

function makeDesk() {
  return createRationDesk();
}

describe("R1 - head of family name", () => {
  it("R1-a: accepts a valid head of family name", () => {
    const desk = makeDesk();
    const result = desk.registerFamily(validFamily());

    expect(result.ok).toBe(true);
  });

  it("R1-b: refuses a whitespace-only name and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ name: "   " });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R1-c: trims leading and trailing spaces from the saved name", () => {
    const desk = makeDesk();
    const input = validFamily({ name: "  Amina Bibi  " });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    expect(desk.getFamily(input.cnic)?.name).toBe("Amina Bibi");
  });
});

describe("R2 - CNIC format", () => {
  it("R2-a: accepts a valid CNIC", () => {
    const desk = makeDesk();
    const result = desk.registerFamily(validFamily());

    expect(result.ok).toBe(true);
  });

  it("R2-b: refuses a CNIC with missing dashes and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ cnic: "4210112345671" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R2-c: refuses a CNIC containing a letter and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ cnic: "4210A-1234567-1" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });
});

describe("R3 - phone format", () => {
  it("R3-a: accepts a valid phone number", () => {
    const desk = makeDesk();
    const result = desk.registerFamily(validFamily());

    expect(result.ok).toBe(true);
  });

  it("R3-b: refuses a 10-digit phone number and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ phone: "0300123456" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R3-c: refuses a phone number that does not start with 03 and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ phone: "04201234567" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R3-d: refuses a phone number containing letters and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ phone: "03AB1234567" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });
});

describe("R4 - allowed area", () => {
  it("R4-a: accepts an area in canonical spelling", () => {
    const desk = makeDesk();
    const input = validFamily({ area: "Korangi" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
  });

  it("R4-b: accepts a lowercase area and saves the canonical spelling", () => {
    const desk = makeDesk();
    const input = validFamily({ area: "korangi" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    expect(desk.getFamily(input.cnic)?.area).toBe("Korangi");
  });

  it("R4-c: refuses an area outside the allowed list and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ area: "Saddar" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });
});

describe("R5 - family members", () => {
  it("R5-a: accepts one family member", () => {
    const desk = makeDesk();
    const result = desk.registerFamily(validFamily({ members: 1 }));

    expect(result.ok).toBe(true);
  });

  it("R5-b: accepts twenty family members", () => {
    const desk = makeDesk();
    const result = desk.registerFamily(validFamily({ members: 20 }));

    expect(result.ok).toBe(true);
  });

  it("R5-c: refuses zero family members and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ members: 0 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R5-d: refuses twenty-one family members and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ members: 21 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R5-e: refuses decimal family members and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ members: 4.5 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });
});

describe("R6 - monthly income", () => {
  it("R6-a: accepts zero monthly income", () => {
    const desk = makeDesk();
    const result = desk.registerFamily(validFamily({ income: 0 }));

    expect(result.ok).toBe(true);
  });

  it("R6-b: refuses negative monthly income and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ income: -1 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R6-c: accepts a valid whole-rupee monthly income", () => {
    const desk = makeDesk();
    const result = desk.registerFamily(validFamily({ income: 25000 }));

    expect(result.ok).toBe(true);
  });

  it("R6-d: refuses decimal monthly income and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 1000.5 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });
});

describe("R7 - duplicate CNIC", () => {
  it("R7-a: refuses a duplicate CNIC and saves no new family", () => {
    const desk = makeDesk();
    const original = validFamily({ name: "Amina Bibi" });
    expect(desk.registerFamily(original).ok).toBe(true);

    const duplicate = validFamily({ name: "Sara Khan", phone: "03211234567" });
    const result = desk.registerFamily(duplicate);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getFamily(original.cnic)?.name).toBe("Amina Bibi");
  });

  it("R7-b: leaves the existing family record unchanged after a duplicate attempt", () => {
    const desk = makeDesk();
    const original = validFamily({
      name: "Amina Bibi",
      phone: "03001234567",
      area: "Korangi",
      members: 3,
      income: 16000,
    });
    expect(desk.registerFamily(original).ok).toBe(true);

    const before = desk.getFamily(original.cnic);
    expect(before).toBeDefined();

    const duplicate = validFamily({
      name: "Sara Khan",
      phone: "03211234567",
      area: "Orangi",
      members: 8,
      income: 50000,
    });
    const result = desk.registerFamily(duplicate);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(original.cnic)).toEqual(before);
  });
});

describe("R8 - eligibility by exact income per person", () => {
  it("R8-a: saves a family with 8000 per person as eligible", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 16000, members: 2 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("eligible");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("eligible");
  });

  it("R8-b: saves a family with 8000.33 per person as review", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 24001, members: 3 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("review");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("review");
  });

  it("R8-c: saves a family with 24000 / 3 = 8000 per person as eligible", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 24000, members: 3 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("eligible");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("eligible");
  });

  it("R8-d: saves a family with 12000 per person as review", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 36000, members: 3 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("review");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("review");
  });

  it("R8-e: saves a family with 12000.33 per person as not_eligible", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 36001, members: 3 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("not_eligible");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("not_eligible");
  });

  it("R8-f: saves a zero-income family as eligible", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 0, members: 4 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("eligible");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("eligible");
  });

  it("R8-g: saves a family with 7999.67 per person as eligible", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 23999, members: 3 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("eligible");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("eligible");
  });

  it("R8-h: saves a family with 11999.67 per person as review", () => {
    const desk = makeDesk();
    const input = validFamily({ income: 35999, members: 3 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("review");
    }
    expect(desk.getFamily(input.cnic)?.status).toBe("review");
  });
});

describe("R9 - CNIC masking", () => {
  it("R9-a: masks the middle digits of a CNIC", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });
});

describe("R10 - invalid input", () => {
  it("R10-a: refuses an invalid phone with a clear message and saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ phone: "0300123456" });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R10-b: an invalid registration attempt saves nothing", () => {
    const desk = makeDesk();
    const input = validFamily({ income: -1 });
    const result = desk.registerFamily(input);

    expect(result.ok).toBe(false);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });
});
