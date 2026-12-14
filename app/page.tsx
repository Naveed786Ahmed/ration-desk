"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { FamilySummary } from "@/app/family-summary";
import { SlipSummary } from "@/app/slip-summary";
import { StockSummary } from "@/app/stock-summary";
import { buildReportCsv } from "@/app/report-csv";
import { ReportFamilyLists, getServedFamiliesForMonth } from "@/app/report-family-lists";
import { AREAS, createRationDesk, ITEMS, maskCnic } from "@/lib/ration-desk";
import type { DeskData, Distribution, Family, Item, Status } from "@/lib/ration-desk";

/** Stable key for this browser's saved Ration Desk data (R11). */
const STORAGE_KEY = "ration-desk-data";

const STATUS_MESSAGES: Record<Status, string> = {
  eligible: "Family registered. Status: eligible for ration.",
  review: "Family registered. Status: needs supervisor review, no ration yet.",
  not_eligible: "Family registered. Status: not eligible.",
};

type FeedbackArea = "family" | "stock" | "distribution";

type Feedback = {
  kind: "success" | "error";
  message: string;
  area: FeedbackArea;
};

type NavKey = "dashboard" | "families" | "distribution" | "stock" | "report";

const NAV_ITEMS: { key: NavKey; label: string; href: string }[] = [
  { key: "dashboard", label: "Dashboard", href: "#dashboard" },
  { key: "families", label: "Families", href: "#families" },
  { key: "distribution", label: "Distribution", href: "#distribution" },
  { key: "stock", label: "Stock", href: "#stock" },
  { key: "report", label: "Report", href: "#report" },
];

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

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

/** Small inline icon used by the navigation. Decorative only. */
function NavIcon({ name }: { name: NavKey }) {
  if (name === "families") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3.3 3.1-6 7-6s7 2.7 7 6H2Zm14.5 0c0-2.1-.7-4-1.9-5.4 3.5.2 6.4 2.6 6.4 5.4h-4.5Z" />
      </svg>
    );
  }

  if (name === "distribution") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M3 7h18v2H3V7Zm0 4h18v2H3v-2Zm0 4h12v2H3v-2Z" />
      </svg>
    );
  }

  if (name === "stock") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 2 3 6.5v11L12 22l9-4.5v-11L12 2Zm0 2.2 6.4 3.2L12 10.6 5.6 7.4 12 4.2ZM5 9.2l6 3v7.1l-6-3V9.2Zm8 10.1v-7.1l6-3v7.1l-6 3Z" />
      </svg>
    );
  }

  if (name === "report") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 4h10l4 4v12H4V4Zm9 1.5V9h3.5L13 5.5ZM7 12h10v2H7v-2Zm0 4h10v2H7v-2Zm0-8h4v2H7V8Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3 3h8v8H3V3Zm10 0h8v5h-8V3ZM3 13h8v8H3v-8Zm10-3h8v11h-8V10Z" />
    </svg>
  );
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
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [stock, setStock] = useState<Record<Item, number>>(() => desk.getStock());
  const [lowItems, setLowItems] = useState<Item[]>(() => desk.getLowStockItems());
  const [stockItem, setStockItem] = useState<Item>(ITEMS[0]);
  const [stockQuantity, setStockQuantity] = useState("");
  const [today, setToday] = useState("");
  const [activeNav, setActiveNav] = useState<NavKey>("dashboard");
  const [distributionCnic, setDistributionCnic] = useState("");
  const [distributionDate, setDistributionDate] = useState("");
  const [latestDistribution, setLatestDistribution] = useState<Distribution | null>(null);
  const [reportMonth, setReportMonth] = useState("");

  // Restore this browser's families and stock once the page runs in the browser (P1, P2).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return;
      }
      const saved: unknown = JSON.parse(raw);
      const restored = createRationDesk(saved);
      setDesk(restored);
      const data = restored.getData();
      setFamilies(readFamilies(data));
      setStock(restored.getStock());
      setLowItems(restored.getLowStockItems());
      setLatestDistribution(data.distributions.length > 0 ? data.distributions[data.distributions.length - 1] : null);
    } catch {
      // Missing, corrupt or unavailable storage: stay with the empty desk.
    }
  }, []);

  // Show the desk date only after mount so server and browser markup agree; also set default distribution date (Asia/Karachi).
  useEffect(() => {
    const now = new Date();
    setToday(
      new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Karachi",
      }).format(now),
    );
    const karachiDate = new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "Asia/Karachi",
    }).format(now);
    setDistributionDate(karachiDate);
    setReportMonth(karachiDate.slice(0, 7));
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
        ? { kind: "success", message: STATUS_MESSAGES[result.status], area: "family" }
        : { kind: "error", message: result.error, area: "family" },
    );

    if (result.ok) {
      const data = desk.getData();
      setFamilies(readFamilies(data));
      saveDesk(data);
    }
  }

  function handleAddStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const quantity = toNumber(stockQuantity);
    const result = desk.addStock(stockItem, quantity);

    if (!result.ok) {
      setFeedback({ kind: "error", message: result.error, area: "stock" });
      return;
    }

    setFeedback({
      kind: "success",
      message: `Added ${quantity} to ${stockItem} stock.`,
      area: "stock",
    });
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setStockQuantity("");

    saveDesk(desk.getData());
  }

  function handleDistribute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = desk.distribute(distributionCnic, distributionDate);

    if (!result.ok) {
      setFeedback({ kind: "error", message: result.error, area: "distribution" });
      return;
    }

    const data = desk.getData();
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setLatestDistribution(data.distributions.length > 0 ? data.distributions[data.distributions.length - 1] : null);
    setFeedback({ kind: "success", message: `Ration distributed. Slip ${result.slip}.`, area: "distribution" });
    saveDesk(data);
  }

  /** Saves the complete desk; a failed save warns but never clears on-screen data (P1). */
  function saveDesk(data: DeskData) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        "Could not save for your next visit because browser storage is unavailable or full. Your current families and stock stay on screen for this session.",
      );
    }
  }

  const report = desk.getMonthlyReport(reportMonth);
  const unservedFamilies = report.notServed.map((reportCnic) => {
    const family = families.find((f) => f.cnic === reportCnic) ?? desk.getFamily(reportCnic);
    return { cnic: reportCnic, name: family?.name ?? "Unknown" };
  });
  const servedFamilies = getServedFamiliesForMonth(desk.getData().distributions, families, reportMonth);

  function handleDownloadReport() {
    if (!report || reportMonth === "") {
      return;
    }
    const csv = buildReportCsv(report, reportMonth, desk.getData().families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${reportMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const eligibleCount = families.filter((family) => family.status === "eligible").length;

  return (
    <div className="rd-shell">
      <a className="rd-skip-link" href="#main-content">
        Skip to main content
      </a>

      <aside className="rd-sidebar" aria-label="Main navigation">
        <div className="rd-brand">
          <span className="rd-brand-mark" aria-hidden="true">
            RD
          </span>
          <span className="rd-brand-text">
            <span className="rd-brand-name">Ration Desk</span>
            <span className="rd-brand-sub">Welfare Management</span>
          </span>
        </div>

        <nav className="rd-nav" aria-label="Sections">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.key}
              className={
                activeNav === item.key ? "rd-nav-link rd-nav-link--active" : "rd-nav-link"
              }
              href={item.href}
              aria-current={activeNav === item.key ? "true" : undefined}
              onClick={() => setActiveNav(item.key)}
            >
              <span className="rd-nav-icon">
                <NavIcon name={item.key} />
              </span>
              <span className="rd-nav-label">{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="rd-sidebar-footer">
          <span className="rd-sidebar-footer-label">Desk</span>
          <span className="rd-sidebar-footer-value">Karachi Welfare Desk</span>
        </div>
      </aside>

      <main className="rd-main" id="main-content" tabIndex={-1}>
        <div className="rd-content">
          <header className="rd-page-header">
            <div className="rd-page-heading">
              <h1 className="rd-page-title">Dashboard</h1>
              <p className="rd-page-subtitle">Monthly ration distribution overview</p>
            </div>
            <div className="rd-header-meta">
              {today !== "" && (
                <span className="rd-date">
                  <span className="rd-date-label">Today</span>
                  <time className="rd-date-value">{today}</time>
                </span>
              )}
              <span className="rd-volunteer">
                <span className="rd-volunteer-mark" aria-hidden="true">
                  V
                </span>
                <span className="rd-volunteer-text">
                  <span className="rd-volunteer-label">Signed in as</span>
                  <span className="rd-volunteer-name">Volunteer</span>
                </span>
              </span>
            </div>
          </header>

          {storageWarning !== null && (
            <p className="rd-alert rd-alert--error rd-banner" role="alert">
              {storageWarning}
            </p>
          )}

          <section className="rd-section" id="dashboard" aria-labelledby="overview-title">
            <div className="rd-section-head">
              <h2 className="rd-section-title" id="overview-title">
                Overview
              </h2>
              <p className="rd-section-desc">A quick view of families and current stock.</p>
            </div>

            <div className="rd-overview-grid">
              <article className="rd-stat">
                <span className="rd-stat-accent rd-stat-accent--blue" aria-hidden="true" />
                <span className="rd-stat-label">Registered families</span>
                <span className="rd-stat-value">{families.length}</span>
                <span className="rd-stat-caption">Families on this desk</span>
              </article>

              <article className="rd-stat">
                <span className="rd-stat-accent rd-stat-accent--green" aria-hidden="true" />
                <span className="rd-stat-label">Eligible families</span>
                <span className="rd-stat-value">{eligibleCount}</span>
                <span className="rd-stat-caption">Approved for monthly ration</span>
              </article>

              <article className="rd-stat">
                <span className="rd-stat-accent rd-stat-accent--navy" aria-hidden="true" />
                <span className="rd-stat-label">Tracked stock items</span>
                <span className="rd-stat-value">{ITEMS.length}</span>
                <span className="rd-stat-caption">Items kept at the desk</span>
              </article>

              <article
                className={
                  lowItems.length > 0 ? "rd-stat rd-stat--attention" : "rd-stat"
                }
              >
                <span className="rd-stat-accent rd-stat-accent--amber" aria-hidden="true" />
                <span className="rd-stat-label">Low stock alerts</span>
                <span className="rd-stat-value">{lowItems.length}</span>
                <span className="rd-stat-caption">
                  {lowItems.length > 0
                    ? "Items at or below threshold"
                    : "All items above threshold"}
                </span>
              </article>
            </div>
          </section>

          <section className="rd-section" id="families" aria-labelledby="families-title">
            <div className="rd-section-head">
              <h2 className="rd-section-title" id="families-title">
                Families
              </h2>
              <p className="rd-section-desc">Register a family and review existing records.</p>
            </div>

            <div className="rd-families-grid">
              <div className="rd-panel">
                <div className="rd-panel-head">
                  <h3 className="rd-panel-title">Register a family</h3>
                  <p className="rd-panel-desc">
                    Add a new household with the head of family details.
                  </p>
                </div>

                <form className="rd-form" onSubmit={handleSubmit} noValidate>
                  <div className="rd-form-grid">
                    <div className="rd-field rd-field--full">
                      <label className="rd-label" htmlFor="name">
                        Head of family name
                      </label>
                      <input
                        className="rd-input"
                        id="name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoComplete="name"
                      />
                    </div>

                    <div className="rd-field">
                      <label className="rd-label" htmlFor="cnic">
                        CNIC
                      </label>
                      <input
                        className="rd-input"
                        id="cnic"
                        type="text"
                        value={cnic}
                        onChange={(event) => setCnic(event.target.value)}
                        placeholder="42101-1234567-1"
                        autoComplete="off"
                      />
                      <span className="rd-hint">Format: 42101-1234567-1</span>
                    </div>

                    <div className="rd-field">
                      <label className="rd-label" htmlFor="phone">
                        Phone
                      </label>
                      <input
                        className="rd-input"
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="03001234567"
                        autoComplete="tel"
                      />
                      <span className="rd-hint">11 digits starting with 03</span>
                    </div>

                    <div className="rd-field">
                      <label className="rd-label" htmlFor="area">
                        Area
                      </label>
                      <select
                        className="rd-select"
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
                    </div>

                    <div className="rd-field">
                      <label className="rd-label" htmlFor="members">
                        Family members
                      </label>
                      <input
                        className="rd-input"
                        id="members"
                        type="number"
                        min="1"
                        max="20"
                        step="1"
                        value={members}
                        onChange={(event) => setMembers(event.target.value)}
                        placeholder="1 to 20"
                      />
                      <span className="rd-hint">Whole number from 1 to 20</span>
                    </div>

                    <div className="rd-field rd-field--full">
                      <label className="rd-label" htmlFor="income">
                        Monthly income (whole rupees)
                      </label>
                      <input
                        className="rd-input"
                        id="income"
                        type="number"
                        min="0"
                        step="1"
                        value={income}
                        onChange={(event) => setIncome(event.target.value)}
                        placeholder="0 or more"
                      />
                      <span className="rd-hint">Total income for the whole family</span>
                    </div>
                  </div>

                  <div className="rd-form-actions">
                    <button className="rd-button rd-button--primary" type="submit">
                      Register family
                    </button>
                  </div>
                </form>

                {feedback !== null && feedback.area === "family" && (
                  <p
                    className={
                      feedback.kind === "success"
                        ? "rd-alert rd-alert--success"
                        : "rd-alert rd-alert--error"
                    }
                    role="status"
                    aria-live="polite"
                  >
                    {feedback.message}
                  </p>
                )}
              </div>

              <div className="rd-panel rd-panel--wide">
                <div className="rd-panel-head">
                  <h3 className="rd-panel-title">Registered families</h3>
                  <p className="rd-panel-desc">
                    {families.length}{" "}
                    {families.length === 1 ? "family is" : "families are"} recorded at this desk.
                  </p>
                </div>

                {families.length === 0 ? (
                  <p className="rd-empty">
                    No families registered yet. Use the form to add the first family.
                  </p>
                ) : (
                  <div className="rd-table-wrap">
                    <table className="rd-table">
                      <caption className="rd-visually-hidden">Registered families</caption>
                      <thead>
                        <tr>
                          <th scope="col">Family</th>
                          <th scope="col">CNIC</th>
                          <th scope="col">Area</th>
                          <th scope="col">Members</th>
                          <th scope="col">Monthly income (Rs)</th>
                          <th scope="col">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {families.map((family) => (
                          <FamilySummary key={family.cnic} family={family} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="rd-section" id="distribution" aria-labelledby="distribution-title">
            <div className="rd-section-head">
              <h2 className="rd-section-title" id="distribution-title">
                Distribution
              </h2>
              <p className="rd-section-desc">Give ration to a registered family and view the latest slip.</p>
            </div>

            <div className="rd-distribution-grid">
              <div className="rd-panel">
                <div className="rd-panel-head">
                  <h3 className="rd-panel-title">Distribute ration</h3>
                  <p className="rd-panel-desc">Select a family by CNIC and the distribution date.</p>
                </div>

                <form className="rd-form" onSubmit={handleDistribute} noValidate>
                  <div className="rd-form-grid">
                    <div className="rd-field rd-field--full">
                      <label className="rd-label" htmlFor="distribution-cnic">
                        CNIC
                      </label>
                      <input
                        className="rd-input"
                        id="distribution-cnic"
                        type="text"
                        value={distributionCnic}
                        onChange={(event) => setDistributionCnic(event.target.value)}
                        placeholder="42101-1234567-1"
                        autoComplete="off"
                      />
                    </div>

                    <div className="rd-field rd-field--full">
                      <label className="rd-label" htmlFor="distribution-date">
                        Date
                      </label>
                      <input
                        className="rd-input"
                        id="distribution-date"
                        type="date"
                        value={distributionDate}
                        onChange={(event) => setDistributionDate(event.target.value)}
                      />
                      <span className="rd-hint">Defaults to today (Asia/Karachi)</span>
                    </div>
                  </div>

                  <div className="rd-form-actions">
                    <button className="rd-button rd-button--primary" type="submit">
                      Give ration
                    </button>
                  </div>
                </form>

                {feedback !== null && feedback.area === "distribution" && (
                  <p
                    className={
                      feedback.kind === "success"
                        ? "rd-alert rd-alert--success"
                        : "rd-alert rd-alert--error"
                    }
                    role="status"
                    aria-live="polite"
                  >
                    {feedback.message}
                  </p>
                )}
              </div>

              <div className="rd-panel rd-panel--wide">
                <div className="rd-panel-head">
                  <h3 className="rd-panel-title">Latest slip</h3>
                  <p className="rd-panel-desc">The most recent successful distribution on this desk.</p>
                </div>

                {latestDistribution !== null ? (
                  (() => {
                    const family = desk.getFamily(latestDistribution.cnic);
                    if (!family) return <p className="rd-empty">No slip details available.</p>;
                    return (
                      <SlipSummary
                        slip={latestDistribution.slip}
                        familyName={family.name}
                        maskedCnic={maskCnic(family.cnic)}
                        area={family.area}
                        date={latestDistribution.date}
                        packageSize={latestDistribution.packageSize}
                        package={latestDistribution.package}
                      />
                    );
                  })()
                ) : (
                  <p className="rd-empty">No ration distributed yet. Complete a distribution to see the slip here.</p>
                )}
              </div>
            </div>
          </section>

          <section className="rd-section" id="stock" aria-labelledby="stock-title">
            <div className="rd-section-head">
              <h2 className="rd-section-title" id="stock-title">
                Stock
              </h2>
              <p className="rd-section-desc">
                Add incoming stock and monitor inventory levels.
              </p>
            </div>

            <div className="rd-panel rd-panel--wide">
              <div className="rd-panel-head">
                <h3 className="rd-panel-title">Add stock</h3>
                <p className="rd-panel-desc">Record a new delivery for any ration item.</p>
              </div>

              <form className="rd-form rd-stock-form" onSubmit={handleAddStock} noValidate>
                <div className="rd-stock-form-grid">
                  <div className="rd-field">
                    <label className="rd-label" htmlFor="stock-item">
                      Item
                    </label>
                    <select
                      className="rd-select"
                      id="stock-item"
                      value={stockItem}
                      onChange={(event) => setStockItem(event.target.value as Item)}
                    >
                      {ITEMS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rd-field">
                    <label className="rd-label" htmlFor="stock-quantity">
                      Quantity (whole number)
                    </label>
                    <input
                      className="rd-input"
                      id="stock-quantity"
                      type="number"
                      min="1"
                      step="1"
                      value={stockQuantity}
                      onChange={(event) => setStockQuantity(event.target.value)}
                      placeholder="1 or more"
                    />
                    <span className="rd-hint">Added to the current quantity</span>
                  </div>

                  <div className="rd-form-actions rd-stock-form-actions">
                    <button className="rd-button rd-button--primary" type="submit">
                      Add stock
                    </button>
                  </div>
                </div>
              </form>

              {feedback !== null && feedback.area === "stock" && (
                <p
                  className={
                    feedback.kind === "success"
                      ? "rd-alert rd-alert--success"
                      : "rd-alert rd-alert--error"
                  }
                  role="status"
                  aria-live="polite"
                >
                  {feedback.message}
                </p>
              )}

              <StockSummary stock={stock} lowItems={lowItems} />
            </div>
          </section>

          <section className="rd-section" id="report" aria-labelledby="report-title">
            <div className="rd-section-head">
              <h2 className="rd-section-title" id="report-title">
                Monthly report
              </h2>
              <p className="rd-section-desc">Review a selected month and download the same report as CSV.</p>
            </div>

            <div className="rd-panel rd-panel--wide">
              <div className="rd-panel-head rd-report-head">
                <div>
                  <h3 className="rd-panel-title">Report for {reportMonth || "selected month"}</h3>
                  <p className="rd-panel-desc">Families served, area counts, stock used, and eligible families not served.</p>
                </div>
                <div className="rd-report-controls">
                  <div className="rd-field rd-report-month-field">
                    <label className="rd-label" htmlFor="report-month">Month</label>
                    <input
                      className="rd-input"
                      id="report-month"
                      type="month"
                      value={reportMonth}
                      onChange={(event) => setReportMonth(event.target.value)}
                    />
                  </div>
                  <button className="rd-button rd-button--primary" type="button" onClick={handleDownloadReport} disabled={!report}>
                    Download CSV
                  </button>
                </div>
              </div>

              {report && (
                <>
                  <div className="rd-overview-grid rd-report-stats">
                    <article className="rd-stat">
                      <span className="rd-stat-accent rd-stat-accent--blue" aria-hidden="true" />
                      <span className="rd-stat-label">Families served</span>
                      <span className="rd-stat-value">{report.familiesServed}</span>
                      <span className="rd-stat-caption">Unique families in {reportMonth}</span>
                    </article>
                    <article className="rd-stat">
                      <span className="rd-stat-accent rd-stat-accent--amber" aria-hidden="true" />
                      <span className="rd-stat-label">Eligible not served</span>
                      <span className="rd-stat-value">{report.notServed.length}</span>
                      <span className="rd-stat-caption">Eligible families still waiting</span>
                    </article>
                  </div>

                  <div className="rd-report-grid">
                    <div className="rd-report-block">
                      <h4 className="rd-panel-title">Area counts</h4>
                      <div className="rd-table-wrap">
                        <table className="rd-table">
                          <caption className="rd-visually-hidden">Families served by area</caption>
                          <thead>
                            <tr>
                              <th scope="col">Area</th>
                              <th scope="col">Families served</th>
                            </tr>
                          </thead>
                          <tbody>
                            {AREAS.map((reportArea) => (
                              <tr key={reportArea}>
                                <td>{reportArea}</td>
                                <td>{report.byArea[reportArea]}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="rd-report-block">
                      <h4 className="rd-panel-title">Stock used</h4>
                      <div className="rd-table-wrap">
                        <table className="rd-table">
                          <caption className="rd-visually-hidden">Stock used in selected month</caption>
                          <thead>
                            <tr>
                              <th scope="col">Item</th>
                              <th scope="col">Quantity used</th>
                              <th scope="col">Unit</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ITEMS.map((item) => (
                              <tr key={item}>
                                <td>{item}</td>
                                <td>{report.stockUsed[item]}</td>
                                <td>{ITEM_UNITS[item]}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  <ReportFamilyLists servedFamilies={servedFamilies} unservedFamilies={unservedFamilies} />
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
