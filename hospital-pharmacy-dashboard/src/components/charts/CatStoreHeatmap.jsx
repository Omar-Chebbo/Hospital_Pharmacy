// src/components/CatStoreHeatmap.jsx
import React, { useEffect, useState } from "react";
import API from "../../api";
import Plot from "react-plotly.js";

export default function CatStoreHeatmap({ filters }) {
  const [matrix, setMatrix] = useState([]);
  const [cats, setCats] = useState([]);
  const [stores, setStores] = useState([]);

  useEffect(() => {
    API.get("/cat-store-sales", { params: filters })
      .then((res) => {
        const records = res.data || [];
        if (!records.length) {
          setMatrix([]);
          return;
        }

        const uniqueCats = [...new Set(records.map((r) => r.CAT))].sort(
          (a, b) => a - b
        );
        const uniqueStores = [...new Set(records.map((r) => r.M))].sort(
          (a, b) => a - b
        );

        const matRaw = uniqueCats.map((cat) =>
          uniqueStores.map((store) => {
            const row = records.find(
              (r) => r.CAT === cat && r.M === store
            );
            return row ? row.SALES : 0;
          })
        );

        // Scale to Millions / Billions for nicer numbers
        const flat = matRaw.flat();
        const maxVal = Math.max(...flat);
        let scale = 1;
        let cbTitle = "Sales";

        if (maxVal >= 1e9) {
          scale = 1e9;
          cbTitle = "Sales (Billions)";
        } else if (maxVal >= 1e6) {
          scale = 1e6;
          cbTitle = "Sales (Millions)";
        }

        const matScaled = matRaw.map((row) =>
          row.map((v) => v / scale)
        );

        setCats(uniqueCats);
        setStores(uniqueStores);
        setMatrix({ data: matScaled, cbTitle });
      })
      .catch((err) => console.error("Cat-store heatmap error:", err));
  }, [filters]);

  if (!matrix.data || !matrix.data.length) {
    return (
      <div className="chart-placeholder">
        No Category × Store data for current filters.
      </div>
    );
  }

  const flat = matrix.data.flat();
  const zmin = Math.min(...flat);
  const zmax = Math.max(...flat);

  return (
    <Plot
      data={[
        {
          type: "heatmap",
          z: matrix.data,
          x: stores,
          y: cats,
          // soft, readable sequential colorscale
          colorscale: [
            [0, "#f5f9ff"],
            [0.25, "#c8ddf5"],
            [0.5, "#8cb9f1"],
            [0.75, "#3d82e0"],
            [1, "#1b4f9c"],
          ],
          zmin,
          zmax,
          colorbar: {
            title: matrix.cbTitle,
            titleside: "right",
          },
        },
      ]}
      layout={{
        title: { text: "Category × Store (Sales)", x: 0.5 },
        xaxis: {
          title: "Store (M)",
          type: "category",
        },
        yaxis: {
          title: "Category (CAT)",
          automargin: true,
        },
        margin: { t: 60, l: 80, r: 40, b: 60 },
        paper_bgcolor: "white",
        plot_bgcolor: "white",
      }}
      style={{ width: "100%", height: "450px" }}
      config={{ displayModeBar: false }}
    />
  );
}
