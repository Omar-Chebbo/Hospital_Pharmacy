import React from "react";
import { FiBell } from "react-icons/fi";

/**
 * DashboardLayout
 * ---------------
 * Pure layout shell: sidebar + topbar + main content + footer.
 * It does NOT know about filters or specific pages – those are passed as children.
 */
export default function DashboardLayout({
  sidebarItems,
  activeMenu,
  
  onChangeMenu,
  children,
}) {
  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className="sidebar-nav">
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">i</div>
          <div className="sidebar-logo-text">
            <span className="brand-name">Pharma</span>
            <span className="brand-sub">Analytics</span>
          </div>
        </div>

        <nav className="sidebar-menu">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                className={`sidebar-item ${isActive ? "active" : ""}`}
                onClick={() => onChangeMenu(item.id)}
              >
                <Icon className="sidebar-icon" />
                <span className="sidebar-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MAIN SHELL */}
      <div className="main-shell">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-left">
            <div className="search-wrapper">
              <input
                className="search-input"
                type="text"
                placeholder="Search here..."
              />
            </div>
          </div>

          <div className="topbar-right">
            <select className="topbar-select" defaultValue="en">
              <option value="en">English (US)</option>
              <option value="ar">Arabic</option>
              <option value="fr">French</option>
            </select>

            <button className="icon-btn">
              <FiBell />
            </button>

            <div className="profile-chip">
              <div className="avatar-circle">A</div>
              <div className="profile-text">
                <span className="profile-name">Admin</span>
                <span className="profile-role">Manager</span>
              </div>
            </div>

            <button className="primary-btn">Download Report</button>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="main-card">
          {children}
        </main>

        {/* FOOTER */}
        <footer className="app-footer">
          © 2025 Hospital Pharmacy Analytics Dashboard
        </footer>
      </div>
    </div>
  );
}
