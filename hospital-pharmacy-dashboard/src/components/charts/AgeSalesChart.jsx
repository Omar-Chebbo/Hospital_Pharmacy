import React, { useState, useEffect } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

export default function AgeSalesChart({ filters }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    API.get("/age-sales", { params: filters })
      .then((res) => setRows(res.data || []))
      .catch((err) => console.error("Age Sales Error:", err));
  }, [filters]);

  if (!rows || rows.length === 0) {
    return (
      <div style={{ padding: "10px", background:"#fafafa", border:"1px solid #ddd" }}>
        No age-group sales data.
      </div>
    );
  }

  // Values
  const ageGroups = rows.map((r) => r.AGE_GROUP);
  const salesRaw = rows.map((r) => r.SALES);

  // Scaling
  const maxVal = Math.max(...salesRaw);
  let scaledVals = salesRaw;
  let label = "Sales";

  if (maxVal > 1e9) {
    scaledVals = salesRaw.map((v) => v / 1e9);
    label = "Sales (Billions)";
  } else if (maxVal > 1e6) {
    scaledVals = salesRaw.map((v) => v / 1e6);
    label = "Sales (Millions)";
  } else if (maxVal > 1e3) {
    scaledVals = salesRaw.map((v) => v / 1e3);
    label = "Sales (Thousands)";
  }

  const barLabels = scaledVals.map((v) =>
    maxVal > 1e9 ? v.toFixed(2) + "B" :
    maxVal > 1e6 ? v.toFixed(2) + "M" :
    maxVal > 1e3 ? v.toFixed(1) + "K" :
    v.toLocaleString()
  );

  return (
    <Plot
      data={[
        {
          type: "bar",
          x: ageGroups,
          y: scaledVals,
          text: barLabels,
          textposition: "outside",
          marker: { color: "#0073e6" },
          hovertemplate:
            "<b>%{x}</b><br>" +
            "Sales: %{customdata:,.2f}<extra></extra>",
          customdata: salesRaw,
        },
      ]}
      layout={{
        title: "Sales by Age Group",
        xaxis: { title: "Age Group" },
        yaxis: { title: label },
        margin: { t: 60, l: 60, r: 20, b: 60 },
      }}
      style={{ width: "100%", height: "420px" }}
    />
  );
}
