// src/components/OverviewTab.jsx
import React from "react";
import MonthlySalesChart from "../charts/MonthlySalesChart";
import StoreTreemap from "../charts/StoreTreemap";
import MovementDistributionChart from "../charts/MovementDistributionChart";

export default function OverviewTab({ filters }) {
  return (
    <div className="overview-container">

      {/* ---- TOP ROW ---- */}
      <div className="overview-row">
        <div className="overview-card large-card">
          <MonthlySalesChart filters={filters} />
        </div>

        <div className="overview-card small-card">
          <StoreTreemap filters={filters} />
        </div>
      </div>

      {/* ---- BOTTOM ROW ---- */}
      <div className="overview-card full-card">
        <MovementDistributionChart filters={filters} />
      </div>

    </div>
  );
}
