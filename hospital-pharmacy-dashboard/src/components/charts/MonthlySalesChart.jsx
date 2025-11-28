import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import API from "../../api";

function MonthlySalesChart({ filters }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    API.get("/monthly-sales", { params: filters })
      .then((res) => setData(res.data))
      .catch((err) => console.error("Chart load error:", err));
  }, [filters]);

  return (
    <Plot
      data={[
        {
          x: data.map((d) => d.MONTH),
          y: data.map((d) => d.SALES),
          type: "scatter",
          mode: "lines+markers",
          line: { width: 3, color: "#0073e6" },
        },
      ]}
      layout={{
          title: { text: "Monthly Sales Trend", x: 0.5 },
          margin: { t: 60, l: 40, r: 40, b: 40 },
          paper_bgcolor: "white",
          plot_bgcolor: "white",
        }}
        config={{ displayModeBar: false }}
        style={{ width: "100%", height: "100%" }}

    />
  );
}

export default MonthlySalesChart;
