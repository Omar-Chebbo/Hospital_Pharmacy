// components/KpiCard.jsx
import React from 'react';
import './KpiCard.css';

const KpiCard = ({ title, value, subtitle, tooltip }) => {
  return (
    <div className="kpi-card">
      <div className="kpi-card-content">
        <div className="kpi-title">{title}</div>

        {/* tooltip on hover */}
        <div className="kpi-value" title={tooltip || value}>
          {value}
        </div>

        {subtitle && <div className="kpi-subtitle">{subtitle}</div>}
      </div>
    </div>
  );
};

export default KpiCard;
