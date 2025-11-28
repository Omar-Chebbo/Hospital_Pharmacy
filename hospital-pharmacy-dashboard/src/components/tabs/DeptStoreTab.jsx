// src/components/DeptStoreTab.jsx
import React from "react";
import TopDepartmentsChart from "../charts/TopDepartmentsChart";
import CatStoreHeatmap from "../charts/CatStoreHeatmap";

export default function DeptStoreTab({ filters }) {
  return (
    <div className="tab-content-wrapper">

      <div className="chart-card">
        <TopDepartmentsChart filters={filters} />
      </div>

      <div className="chart-card">
        <CatStoreHeatmap filters={filters} />
      </div>

    </div>
  );
}
