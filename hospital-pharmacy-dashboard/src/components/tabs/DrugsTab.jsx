import React, { useState } from "react";
import TopArticlesChart from "../charts/TopArticlesChart";

export default function DrugsTab({ filters }) {
  const [topn, setTopn] = useState(15);

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ color: "#003366", marginBottom: "20px" }}>
        🔬 Top Selling Drugs
      </h2>

      {/* Top N Selector */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ fontWeight: "600", marginRight: "10px" }}>
          Top N Drugs:
        </label>
        <select
          value={topn}
          onChange={(e) => setTopn(Number(e.target.value))}
          style={{
            padding: "6px 10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        >
          {[5, 10, 15, 20, 30, 40, 50].map((n) => (
            <option key={n} value={n}>
              Top {n}
            </option>
          ))}
        </select>
      </div>

      {/* Chart */}
      <TopArticlesChart filters={filters} topn={topn} />
    </div>
  );
}
