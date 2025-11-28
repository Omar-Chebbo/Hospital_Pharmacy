import React from "react";
import KpiCard from "../components/common/KpiCard";
import Tabs from "../components/tabs/Tabs";

/**
 * DashboardPage
 * -------------
 * Contains the dashboard header, active-filters summary,
 * KPI cards row, and the analytics tabs.
 */
export default function DashboardPage({
  selectedFilters,
  kpis,
  formatNumber,
  formatFullNumber,
  filtersForCharts,
  onOpenFilters,
}) {
  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">
            A quick data overview of the inventory and pharmacy activity.
          </p>
        </div>

        <div className="dashboard-header-actions">
          <button className="secondary-btn" onClick={onOpenFilters}>
            Filters
          </button>
          <span className="last-refreshed">
            Last refreshed: {new Date().toLocaleString()}
          </span>
        </div>
      </div>

      {/* Active Filters Summary */}
      <section className="active-filters">
        <strong>Active filters:</strong>{" "}
        {selectedFilters.years.length > 0
          ? `Years: ${selectedFilters.years.join(", ")}`
          : "Years: (default)"}
        {selectedFilters.stores.length > 0 &&
          ` | Stores: ${selectedFilters.stores.join(", ")}`}
        {selectedFilters.depts.length > 0 &&
          ` | Depts: ${selectedFilters.depts.join(", ")}`}
        {selectedFilters.movtypes.length > 0 &&
          ` | Movements: ${selectedFilters.movtypes.join(", ")}`}
        {selectedFilters.article &&
          ` | Article: "${selectedFilters.article}"`}
      </section>

            {/* KPI ROW */}
      <section className="kpi-row">
        <KpiCard
          title="Total Sales"
          value={formatNumber(kpis.total_sales)}
          tooltip={formatFullNumber(kpis.total_sales)}
        />
        <KpiCard
          title="Total Quantity"
          value={formatNumber(kpis.total_qty)}
          tooltip={formatFullNumber(kpis.total_qty)}
        />
        <KpiCard
          title="Unique Documents"
          value={formatNumber(kpis.unique_docs)}
          tooltip={formatFullNumber(kpis.unique_docs)}
        />
        <KpiCard
          title="Avg Unit Price"
          value={formatNumber(kpis.avg_unit_price)}
          tooltip={formatFullNumber(kpis.avg_unit_price)}
        />
      </section>


      {/* TABS WITH DETAILED CHARTS */}
      <div className="tabs-container">
        <div className="tab-content-wrapper">
          <Tabs filters={filtersForCharts} />
        </div>
      </div>
    </div>
  );
}
