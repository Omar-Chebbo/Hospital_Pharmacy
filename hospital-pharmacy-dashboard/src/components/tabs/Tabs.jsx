// src/components/Tabs.jsx
import React from "react";
import OverviewTab from "./OverviewTab";
import DeptStoreTab from "./DeptStoreTab";
import DrugsTab from "./DrugsTab";
import AgeTab from "./AgeTab";
import YearCompareTab from "./YearCompareTab";
import TableTab from "./TableTab";
import CorrelationTab from "./CorrelationTab";
import PdfReportTab from "./PdfReportTab"; 


export default function Tabs({ filters }) {
  const [activeTab, setActiveTab] = React.useState("Overview");

  const tabs = [
    "Overview",
    "Dept & Store",
    "Drugs",
    "Age",
    "Year Compare",
    "Table",
    "Correlation",
    "PDF Report",
  ];

  return (
    <div className="tabs-container">
      <div className="tab-buttons">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`tab-button ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === "Overview" && <OverviewTab filters={filters} />}

        {activeTab === "Dept & Store" && <DeptStoreTab filters={filters} />}

        {activeTab === "Drugs" && <DrugsTab filters={filters} />}

        {activeTab === "Age" && <AgeTab filters={filters} />}

        {activeTab === "Year Compare" && <YearCompareTab filters={filters} />}

        {activeTab === "Table" && <TableTab filters={filters} />}

        {activeTab === "Correlation" && <CorrelationTab filters={filters} />}
        {activeTab === "PDF Report" && <PdfReportTab filters={filters} />}
      </div>
    </div>
  );
}
