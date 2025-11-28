import React from "react";
import YearCompareChart from "../charts/YearCompareChart";

export default function YearCompareTab({ filters }) {
  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ color: "#003366", marginBottom: "20px" }}>
        📆 Yearly Sales Comparison
      </h2>

      <YearCompareChart filters={filters} />
    </div>
  );
}
