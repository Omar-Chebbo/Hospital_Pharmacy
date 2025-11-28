// src/components/MovementDistributionChart.jsx
import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

function MovementDistributionChart({ filters }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

 useEffect(() => {
  let isMounted = true;

  async function fetchData() {
    if (isMounted) setLoading(true);

    try {
      const res = await API.get("/movement-distribution", { params: filters });
      if (isMounted) setData(res.data || []);
    } catch (err) {
      console.error("Movement distribution error:", err);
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
    return <div className="chart-placeholder">Loading movement distribution…</div>;
  }

  if (!data.length) {
    return (
      <div className="chart-placeholder">
        No movement-type data available for current filters.
      </div>
    );
  }

  return (
    <Plot
      data={[
        {
          type: "pie",
          labels: data.map((d) => d.movement_type),
          values: data.map((d) => d.count),
          hole: 0,
          hovertemplate: "%{label}: %{value}<extra></extra>",
        },
      ]}
      layout={{
        title: { text: "Movement Type Distribution", x: 0.5 },
        margin: { t: 60, l: 40, r: 40, b: 40 },
        paper_bgcolor: "white",
        plot_bgcolor: "white",
        }}
        config={{ displayModeBar: false }}
        style={{ width: "100%", height: "100%" }}


    />
  );
}

export default MovementDistributionChart;
