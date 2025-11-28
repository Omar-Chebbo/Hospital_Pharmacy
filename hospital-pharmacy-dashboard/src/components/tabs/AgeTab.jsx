import React from "react";
import AgeSalesChart from "../charts/AgeSalesChart";
import AgeHistogramChart from "../charts/AgeHistogramChart";

export default function AgeTab({ filters }) {
  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ color: "#003366", marginBottom: "20px" }}>
        👶 Age Analysis
      </h2>

      <div style={{ marginBottom: "40px" }}>
        <AgeSalesChart filters={filters} />
      </div>

      <div>
        <AgeHistogramChart filters={filters} />
      </div>
    </div>
  );
}
