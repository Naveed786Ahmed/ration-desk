import { maskCnic } from "@/lib/ration-desk";
import type { Family } from "@/lib/ration-desk";

type FamilySummaryProps = {
  family: Family;
};

/** Shows one registered family with a masked CNIC (R9). */
export function FamilySummary({ family }: FamilySummaryProps) {
  return (
    <section>
      <h2>{family.name}</h2>
      <dl>
        <dt>CNIC</dt>
        <dd>{maskCnic(family.cnic)}</dd>
        <dt>Phone</dt>
        <dd>{family.phone}</dd>
        <dt>Area</dt>
        <dd>{family.area}</dd>
        <dt>Members</dt>
        <dd>{family.members}</dd>
        <dt>Monthly income</dt>
        <dd>{family.income}</dd>
        <dt>Status</dt>
        <dd>{family.status}</dd>
      </dl>
    </section>
  );
}
