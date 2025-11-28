import React, { useState, useEffect } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

export default function TopArticlesChart({ filters, topn }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const params = { ...filters, topn };

    API.get("/top-articles", { params })
      .then((res) => {
        setRows(res.data || []);
      })
      .catch((err) => {
        console.error("Top Articles error:", err);
      });
  }, [filters, topn]);

  if (!rows || rows.length === 0) {
    return (
      <div
        style={{
          marginTop: "20px",
          padding: "15px",
          borderRadius: "8px",
          background: "#fafafa",
          border: "1px solid #ddd",
        }}
      >
        No drug data for the current filters.
      </div>
    );
  }

  // Extract values
  const articles = rows.map((r) => r.ARTICLE);
  const salesRaw = rows.map((r) => r.SALES);

  // Scaling (Millions / Billions)
  const maxVal = Math.max(...salesRaw);
  let scaledVals = salesRaw;
  let xLabel = "Sales";

  if (maxVal > 1e9) {
    scaledVals = salesRaw.map((v) => v / 1e9);
    xLabel = "Sales (Billions)";
  } else if (maxVal > 1e6) {
    scaledVals = salesRaw.map((v) => v / 1e6);
    xLabel = "Sales (Millions)";
  } else if (maxVal > 1e3) {
    scaledVals = salesRaw.map((v) => v / 1e3);
    xLabel = "Sales (Thousands)";
  }

  // Format text labels for bars (1.52M etc.)
  const formattedText = scaledVals.map((v) => {
    if (maxVal > 1e9) return v.toFixed(2) + "B";
    if (maxVal > 1e6) return v.toFixed(2) + "M";
    if (maxVal > 1e3) return v.toFixed(1) + "K";
    return v.toLocaleString();
  });

  // 🔥 Dynamic height so all bars and labels fit properly
  const dynamicHeight = Math.max(450, rows.length * 28);

  return (
    <div
      style={{
        width: "100%",
        height: "auto",
        overflow: "visible",       // FIX: let chart expand fully
        paddingBottom: "40px",     // avoid clipping bottom labels
      }}
    >
      <Plot
        data={[
          {
            type: "bar",
            orientation: "h",
            x: scaledVals,
            y: articles,
            marker: {
              color: "#0073e6",
            },

            // Visible formatted labels on bars
            text: formattedText,
            textposition: "outside",

            // Hover shows full real value
            customdata: salesRaw,
            hovertemplate:
              "<b>%{y}</b><br>" +
              "Sales: %{customdata:,.2f}<extra></extra>",
          },
        ]}
        layout={{
          title: `Top ${topn} Drugs by Sales`,
          titlefont: { size: 22 },
          xaxis: { title: xLabel },
          yaxis: {
            automargin: true,
            tickfont: { size: 12 },
          },

          // More space for long labels
          margin: { l: 260, r: 40, t: 60, b: 60 },

          paper_bgcolor: "white",
          plot_bgcolor: "white",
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
