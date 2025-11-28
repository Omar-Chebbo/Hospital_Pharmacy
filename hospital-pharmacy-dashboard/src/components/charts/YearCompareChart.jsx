import React, { useState, useEffect } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

export default function YearCompareChart({ filters }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    API.get("/year-compare", { params: filters })
      .then((res) => setRows(res.data || []))
      .catch((err) => console.error("Year Compare Error:", err));
  }, [filters]);

  if (!rows || rows.length === 0) {
    return (
      <div
        style={{
          padding: "15px",
          background: "#fafafa",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      >
        No yearly comparison data for current filters.
      </div>
    );
  }

  // Extract all unique years
  const years = [...new Set(rows.map((r) => r.YEAR))].sort();

  // Extract months in correct order (YYYY-MM sorted automatically)
  const months = [...new Set(rows.map((r) => r.MONTH))].sort();

  // Build one line series per year
  const traces = years.map((y) => {
    const dataForYear = rows.filter((r) => r.YEAR === y);

    const salesMap = {};
    dataForYear.forEach((r) => (salesMap[r.MONTH] = r.SALES));

    const yValues = months.map((m) => salesMap[m] || 0);

    return {
      x: months,
      y: yValues,
      mode: "lines+markers",
      name: y.toString(),
      marker: { size: 6 },
      hovertemplate:
        `<b>Year: ${y}</b><br>` +
        "Month: %{x}<br>" +
        "Sales: %{y:,.2f}<extra></extra>",
    };
  });

  // Dynamic height if many years
  const dynamicHeight = Math.max(500, years.length * 80);

  return (
    <Plot
      data={traces}
      layout={{
        title: "Sales by Month — Year Over Year Comparison",
        titlefont: { size: 20 },
        xaxis: {
          title: "Month",
          tickangle: -45,
          automargin: true,
        },
        yaxis: {
          title: "Sales",
        },
        legend: {
          orientation: "h",
          y: -0.2,
          x: 0,
        },
        margin: { l: 60, r: 40, t: 60, b: 120 },
        autosize: true,
      }}
      style={{
        width: "100%",
        height: `${dynamicHeight}px`,
      }}
    />
  );
}
