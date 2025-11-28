import React, { useState } from "react";
import API from "../../api";

export default function PdfReportTab({ filters }) {
  const [loading, setLoading] = useState(false);

  const downloadPdf = async () => {
    try {
      setLoading(true);
      const res = await API.get("/pdf-report", {
        params: filters,
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "Hospital_Pharmacy_Report.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error("PDF download error:", e);
      alert("Failed to generate PDF. Check backend /pdf-report endpoint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ color: "#003366", marginBottom: 12 }}>📄 PDF Report</h2>
      <div className="overview-card" style={{ padding: 16 }}>
        <p style={{ marginTop: 0 }}>
          Generates a PDF report based on current filters + KPIs.
        </p>

        <button className="primary-btn" onClick={downloadPdf} disabled={loading}>
          {loading ? "Generating..." : "Download PDF Report"}
        </button>
      </div>
    </div>
  );
}
