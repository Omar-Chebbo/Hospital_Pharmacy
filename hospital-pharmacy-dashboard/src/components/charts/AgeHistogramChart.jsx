import React, { useState, useEffect } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

export default function AgeHistogramChart({ filters }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    API.get("/age-distribution", { params: filters })
      .then((res) => setRows(res.data || []))
      .catch((err) => console.error("Age Histogram Error:", err));
  }, [filters]);

  if (!rows || rows.length === 0) {
    return (
      <div style={{ padding: "10px", background:"#fafafa", border:"1px solid #ddd" }}>
        No age distribution data.
      </div>
    );
  }

  const ranges = rows.map((r) => r.range);
  const values = rows.map((r) => r.count);

  // 🔥 Dynamic height — show all bins properly
  const dynamicHeight = Math.max(400, rows.length * 26);

  return (
    <div
      style={{
        width: "100%",
        height: "auto",
        overflow: "visible",
        paddingBottom: "40px",
      }}
    >
      <Plot
        data={[
          {
            type: "bar",
            x: ranges,
            y: values,
            marker: { color: "#0073e6" },
            text: values,
            textposition: "outside",
            hovertemplate:
              "<b>Age: %{x}</b><br>" +
              "Count: %{y}<extra></extra>",
          },
        ]}
        layout={{
          title: "Age Distribution (Histogram)",
          xaxis: { title: "Age Range" },
          yaxis: { title: "Count" },
          margin: { t: 60, l: 60, r: 20, b: 80 },
          autosize: true,
        }}
        style={{
          width: "100%",
          height: `${dynamicHeight}px`,
        }}
      />
    </div>
  );
}
