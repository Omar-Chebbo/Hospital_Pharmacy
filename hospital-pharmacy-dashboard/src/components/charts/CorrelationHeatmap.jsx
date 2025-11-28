import React, { useEffect, useMemo, useState } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

export default function CorrelationHeatmap({ filters }) {
  const [payload, setPayload] = useState(null); // null = not loaded yet
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true); // start true (no effect state set needed)

  useEffect(() => {
    const controller = new AbortController();

    // IMPORTANT: no setState here (to satisfy eslint react-hooks/set-state-in-effect)

    API.get("/correlation", { params: filters, signal: controller.signal })
      .then((res) => {
        setPayload(res.data);
        setError(null);
      })
      .catch((err) => {
        // axios cancel cases vary by version
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") return;
        console.error("Correlation load error:", err);
        setError("Failed to load correlation data.");
        setPayload({ columns: [], matrix: {} });
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [filters]);

  const { columns, z, text } = useMemo(() => {
    const cols = payload?.columns || [];
    const matrix = payload?.matrix || {};

    const zVals = cols.map((r) =>
      cols.map((c) => {
        const v = matrix?.[r]?.[c];
        return typeof v === "number" ? v : null;
      })
    );

    const textVals = zVals.map((row) =>
      row.map((v) => (typeof v === "number" ? v.toFixed(2) : ""))
    );

    return { columns: cols, z: zVals, text: textVals };
  }, [payload]);

  if (loading && payload === null) return <div style={{ padding: 12 }}>Loading correlation…</div>;
  if (error) return <div style={{ padding: 12 }}>{error}</div>;

  if (!columns || columns.length < 2) {
    return (
      <div style={{ padding: 12 }}>
        Not enough numeric columns to compute correlation.
      </div>
    );
  }

  return (
    <Plot
        data={[
          {
            type: "heatmap",
            x: columns,
            y: columns,
            z,
            text,
            texttemplate: "%{text}",
            hovertemplate:
              "<b>%{x}</b> vs <b>%{y}</b><br>Correlation: %{z:.3f}<extra></extra>",
            zmin: -1,
            zmax: 1,
            zmid: 0,
            colorscale: [
              [0, "#b91c1c"],   // strong negative
              [0.5, "#f9fafb"], // near zero
              [1, "#1d4ed8"],   // strong positive
            ],
            showscale: true,
            colorbar: {
              title: "Correlation",
              thickness: 10,
              len: 0.7,
              outlinewidth: 0,
            },
            xgap: 1,
            ygap: 1,
          },
        ]}
        layout={{
          title: {
            text: "Correlation Between Metrics",
            x: 0.5,
            xanchor: "center",
            font: {
              size: 20,
              family:
                "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              color: "#111827",
            },
          },
          margin: { t: 70, l: 80, r: 40, b: 60 },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "white",
          xaxis: {
            side: "bottom",
            tickangle: 0,
            ticks: "",
            showgrid: false,
            zeroline: false,
            tickfont: { size: 12, color: "#4b5563" },
          },
          yaxis: {
            autorange: "reversed",
            ticks: "",
            showgrid: false,
            zeroline: false,
            tickfont: { size: 12, color: "#4b5563" },
          },
          hoverlabel: {
            bgcolor: "white",
            bordercolor: "#e5e7eb",
            font: { color: "#111827", size: 11 },
          },
        }}
        config={{ displayModeBar: false, responsive: true }}
        style={{ width: "100%", height: "520px" }}
      />

  );
}
