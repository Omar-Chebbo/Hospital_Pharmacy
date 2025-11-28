// src/components/TopDepartmentsChart.jsx
import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

export default function TopDepartmentsChart({ filters }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    API.get("/top-departments", { params: filters })
      .then((res) => setRows(res.data || []))
      .catch((err) => console.error("Top departments error:", err));
  }, [filters]);

  if (!rows.length) {
    return (
      <div className="chart-placeholder">
        No department data for current filters.
      </div>
    );
  }

  // X labels as *strings* => categorical axis
  const departments = rows.map((r) => String(r["C.S"]));
  const salesRaw = rows.map((r) => r["SALES"]);

  const maxVal = Math.max(...salesRaw);
  let scale = 1;
  let yLabel = "Sales";

  if (maxVal >= 1e9) {
    scale = 1e9;
    yLabel = "Sales (Billions)";
  } else if (maxVal >= 1e6) {
    scale = 1e6;
    yLabel = "Sales (Millions)";
  }

  const salesScaled = salesRaw.map((v) => v / scale);

  return (
    <Plot
      data={[
        {
          type: "bar",
          x: departments,
          y: salesScaled,
          marker: { color: "#4a90e2" },
          hovertemplate:
            "Dept: %{x}<br>Sales: %{y:.2f} " +
            (scale === 1e9 ? "B" : scale === 1e6 ? "M" : "") +
            "<extra></extra>",
        },
      ]}
      layout={{
        title: { text: "Top Departments by Sales", x: 0.5 },
        xaxis: {
          title: "Department (C.S)",
          type: "category",
          automargin: true,
        },
        yaxis: {
          title: yLabel,
          rangemode: "tozero",
          automargin: true,
          gridcolor: "#e5e7eb",
        },
        margin: { t: 60, l: 60, r: 20, b: 80 },
        paper_bgcolor: "white",
        plot_bgcolor: "white",
      }}
      style={{ width: "100%", height: "420px" }}
      config={{ displayModeBar: false }}
    />
  );
}
