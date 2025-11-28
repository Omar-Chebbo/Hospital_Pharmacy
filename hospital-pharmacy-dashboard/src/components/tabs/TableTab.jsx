// src/components/TableTab.jsx
import React from "react";
import PaginatedTable from "../common/PaginatedTable";
import API from "../../api";

export default function TableTab({ filters }) {
  const downloadCSV = async () => {
  try {
    const res = await API.get("/table", {
      params: { ...filters, offset: 0, limit: 999999 },
      responseType: "blob",
    });

    const blob = new Blob([res.data], {
      type: res.headers?.["content-type"] || "text/csv;charset=utf-8",
    });

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "pharmacy_filtered.csv";
    document.body.appendChild(a);  // ✅ important for some browsers
    a.click();
    a.remove();

    setTimeout(() => window.URL.revokeObjectURL(url), 1500); // ✅ delay revoke
  } catch (err) {
    console.error("CSV download error:", err);
  }
};


  return (
    <div
      style={{
        padding: "20px",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,        // 👈 allow shrinking inside flex
        overflowX: "hidden" // 👈 do NOT let this tab create page-wide scroll
      }}
    >
      <h2 style={{ color: "#003366", marginBottom: "20px" }}>
        📋 Filtered Data Table
      </h2>

      <button
        onClick={downloadCSV}
        style={{
          marginBottom: "15px",
          padding: "8px 16px",
          borderRadius: "8px",
          border: "1px solid #0073e6",
          color: "#0073e6",
          background: "white",
          cursor: "pointer",
        }}
      >
        ⬇ Download CSV
      </button>

      {/* extra safety wrapper */}
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          overflowX: "hidden",
        }}
      >
        <PaginatedTable filters={filters} />
      </div>
    </div>
  );
}
