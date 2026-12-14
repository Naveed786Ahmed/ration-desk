import { maskCnic } from "@/lib/ration-desk";
import type { Family, Status } from "@/lib/ration-desk";

type FamilySummaryProps = {
  family: Family;
};

/** Human labels for the stored status values. Presentation only. */
const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Needs review",
  not_eligible: "Not eligible",
};

/** Badge styling for each stored status. Presentation only. */
const STATUS_CLASSES: Record<Status, string> = {
  eligible: "rd-badge--success",
  review: "rd-badge--warning",
  not_eligible: "rd-badge--neutral",
};

/** Shows one registered family as a table row with a masked CNIC (R9). */
export function FamilySummary({ family }: FamilySummaryProps) {
  return (
    <tr className="rd-family-row">
      <td data-label="Family">
        <span className="rd-table-value">
          <span className="rd-family-name">{family.name}</span>
          <span className="rd-family-phone">{family.phone}</span>
        </span>
      </td>
      <td data-label="CNIC">
        <span className="rd-table-value">
          <span className="rd-mono">{maskCnic(family.cnic)}</span>
        </span>
      </td>
      <td data-label="Area">
        <span className="rd-table-value">{family.area}</span>
      </td>
      <td data-label="Members">
        <span className="rd-table-value">{family.members}</span>
      </td>
      <td data-label="Monthly income (Rs)">
        <span className="rd-table-value">{family.income}</span>
      </td>
      <td data-label="Status">
        <span className="rd-table-value">
          <span className={`rd-badge ${STATUS_CLASSES[family.status]}`}>
            {STATUS_LABELS[family.status]}
          </span>
        </span>
      </td>
    </tr>
  );
}
