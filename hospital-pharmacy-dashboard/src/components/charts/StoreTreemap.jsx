// src/components/StoreTreemap.jsx
import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

function StoreTreemap({ filters }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  let isMounted = true;

  async function fetchData() {
    if (isMounted) setLoading(true);

    try {
      const res = await API.get("/sales-by-store", { params: filters });
      if (isMounted) setData(res.data || []);
    } catch (err) {
      console.error("Store treemap error:", err);
    } finally {
      if (isMounted) setLoading(false);
    }
  }

  fetchData();

  return () => {
    isMounted = false;
  };
}, [filters]);


  if (loading && !data.length) {
    return <div className="chart-placeholder">Loading store sales…</div>;
  }

  if (!data.length) {
    return (
      <div className="chart-placeholder">
        No store data available for current filters.
      </div>
    );
  }

  return (
    <Plot
      data={[
        {
          type: "treemap",
          labels: data.map((d) => d.M),
          parents: data.map(() => ""), // single level
          values: data.map((d) => d.SALES),
          hovertemplate: "Store (M): %{label}<br>Sales: %{value:,.0f}<extra></extra>",
        },
      ]}
      layout={{
        title: { text: "Sales by Store (M)", x: 0.5 },
        margin: { t: 60, l: 40, r: 40, b: 40 },
        paper_bgcolor: "white",
        plot_bgcolor: "white",
      }}
      config={{ displayModeBar: false }}
      style={{ width: "100%", height: "100%" }}

    />
  );
}

export default StoreTreemap;
