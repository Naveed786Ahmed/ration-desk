import { maskCnic } from "@/lib/ration-desk";
import type { Distribution, Family } from "@/lib/ration-desk";

export type ReportFamily = { cnic: string; name: string };

export function getServedFamiliesForMonth(
  distributions: Distribution[],
  families: Family[],
  month: string,
): ReportFamily[] {
  if (!month) return [];
  const seen = new Set<string>();
  const result: ReportFamily[] = [];
  for (const d of distributions) {
    if (d.date.slice(0, 7) !== month) continue;
    if (seen.has(d.cnic)) continue;
    seen.add(d.cnic);
    const family = families.find((f) => f.cnic === d.cnic);
    result.push({ cnic: d.cnic, name: family?.name ?? "Unknown" });
  }
  return result;
}

export function ReportFamilyLists({
  servedFamilies,
  unservedFamilies,
}: {
  servedFamilies: ReportFamily[];
  unservedFamilies: ReportFamily[];
}) {
  return (
    <div className="rd-report-grid">
      <div className="rd-report-block">
        <h4 className="rd-panel-title">Families who received ration</h4>
        {servedFamilies.length === 0 ? (
          <p className="rd-empty">No families received ration this month.</p>
        ) : (
          <div className="rd-table-wrap">
            <table className="rd-table">
              <caption className="rd-visually-hidden">Families who received ration</caption>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">CNIC</th>
                </tr>
              </thead>
              <tbody>
                {servedFamilies.map((family) => (
                  <tr key={family.cnic}>
                    <td>{family.name}</td>
                    <td>{maskCnic(family.cnic)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rd-report-block">
        <h4 className="rd-panel-title">Eligible families not served</h4>
        {unservedFamilies.length === 0 ? (
          <p className="rd-empty">All eligible families were served this month.</p>
        ) : (
          <div className="rd-table-wrap">
            <table className="rd-table">
              <caption className="rd-visually-hidden">Eligible families not served</caption>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">CNIC</th>
                </tr>
              </thead>
              <tbody>
                {unservedFamilies.map((family) => (
                  <tr key={family.cnic}>
                    <td>{family.name}</td>
                    <td>{maskCnic(family.cnic)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
