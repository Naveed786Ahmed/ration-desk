"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { FamilySummary } from "@/app/family-summary";
import { AREAS, createRationDesk } from "@/lib/ration-desk";
import type { Family, Status } from "@/lib/ration-desk";

/** Stable key for this browser's saved Ration Desk data (R11). */
const STORAGE_KEY = "ration-desk-data";

const STATUS_MESSAGES: Record<Status, string> = {
  eligible: "Family registered. Status: eligible for ration.",
  review: "Family registered. Status: needs supervisor review, no ration yet.",
  not_eligible: "Family registered. Status: not eligible.",
};

type Feedback =
  | { kind: "success"; status: Status }
  | { kind: "error"; message: string };

/** Reads a form field as a number; an empty field is passed on as invalid. */
function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

/** Reads the families from data returned by the desk; the desk keeps the rules. */
function readFamilies(data: unknown): Family[] {
  if (data === null || typeof data !== "object") {
    return [];
  }
  const saved = data as { families?: Family[] };
  return Array.isArray(saved.families) ? saved.families : [];
}

export default function Home() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [families, setFamilies] = useState<Family[]>([]);
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [members, setMembers] = useState("");
  const [income, setIncome] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Restore this browser's families once the page is running in the browser (R11).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return;
      }
      const saved: unknown = JSON.parse(raw);
      const restored = createRationDesk(saved);
      setDesk(restored);
      setFamilies(readFamilies(restored.getData()));
    } catch {
      // Missing, corrupt or unavailable storage: stay with the empty desk.
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: toNumber(members),
      income: toNumber(income),
    });

    setFeedback(
      result.ok
        ? { kind: "success", status: result.status }
        : { kind: "error", message: result.error },
    );

    if (result.ok) {
      const data = desk.getData();
      setFamilies(readFamilies(data));
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Storage unavailable: keep working in memory for this session.
      }
    }
  }

  return (
    <main>
      <h1>Ration Desk</h1>
      <p>Register a family asking for monthly ration.</p>

      <form onSubmit={handleSubmit} noValidate>
        <p>
          <label htmlFor="name">Head of family name</label>
          <br />
          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
          />
        </p>

        <p>
          <label htmlFor="cnic">CNIC</label>
          <br />
          <input
            id="cnic"
            type="text"
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
            placeholder="42101-1234567-1"
            autoComplete="off"
          />
        </p>

        <p>
          <label htmlFor="phone">Phone</label>
          <br />
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="03001234567"
            autoComplete="tel"
          />
        </p>

        <p>
          <label htmlFor="area">Area</label>
          <br />
          <select
            id="area"
            value={area}
            onChange={(event) => setArea(event.target.value)}
          >
            <option value="">Select an area</option>
            {AREAS.map((allowed) => (
              <option key={allowed} value={allowed}>
                {allowed}
              </option>
            ))}
          </select>
        </p>

        <p>
          <label htmlFor="members">Family members</label>
          <br />
          <input
            id="members"
            type="number"
            min="1"
            max="20"
            step="1"
            value={members}
            onChange={(event) => setMembers(event.target.value)}
            placeholder="1 to 20"
          />
        </p>

        <p>
          <label htmlFor="income">Monthly income (whole rupees)</label>
          <br />
          <input
            id="income"
            type="number"
            min="0"
            step="1"
            value={income}
            onChange={(event) => setIncome(event.target.value)}
            placeholder="0 or more"
          />
        </p>

        <button type="submit">Register</button>
      </form>

      {feedback !== null && (
        <p role="status" aria-live="polite">
          {feedback.kind === "success"
            ? STATUS_MESSAGES[feedback.status]
            : feedback.message}
        </p>
      )}

      <section>
        <h2>Registered families</h2>
        {families.length === 0 ? (
          <p>No families registered yet.</p>
        ) : (
          <ul>
            {families.map((family) => (
              <li key={family.cnic}>
                <FamilySummary family={family} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
