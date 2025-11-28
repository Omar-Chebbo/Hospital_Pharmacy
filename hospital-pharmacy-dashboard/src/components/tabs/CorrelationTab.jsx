import React from "react";
import CorrelationHeatmap from "../charts/CorrelationHeatmap";

export default function CorrelationTab({ filters }) {
  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ color: "#003366", marginBottom: 12 }}>📌 Correlation</h2>
      <div className="overview-card" style={{ padding: 12 }}>
        <CorrelationHeatmap filters={filters} />
      </div>
    </div>
  );
}
