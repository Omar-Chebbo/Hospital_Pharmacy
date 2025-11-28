import React, { useEffect, useState } from "react";
import API from "./api";
import "./App.css";
import FilterPanel from "./components/filters/FilterPanel";

import {
  FiHome,
  FiBox,
  FiBarChart2,
  FiShoppingBag,
  FiMail,
  FiBell,
  FiMessageCircle,
  FiSettings,
  FiHelpCircle,
} from "react-icons/fi";

import DashboardLayout from "./layouts/DashboardLayout";
import DashboardPage from "./pages/DashboardPage";
import InventoryPage from "./pages/InventoryPage";
import ReportsPage from "./pages/ReportsPage";
import OrdersPage from "./pages/OrdersPage";
import ContactPage from "./pages/ContactPage";
import NotificationsPage from "./pages/NotificationsPage";
import ChatPage from "./pages/ChatPage";
import SettingsPage from "./pages/SettingsPage";
import HelpPage from "./pages/HelpPage";


function App() {
  // ------------------------------
  // FILTER STATE
  // ------------------------------
  const [selectedFilters, setSelectedFilters] = useState({
    years: ["2019", "2022", "2023", "2024"],
    stores: [],
    depts: [],
    wards: [],
    movtypes: [],
    cats: [],
    age_groups: [],
    article: "",
  });

  // ------------------------------
  // FILTER OPTIONS FROM BACKEND
  // ------------------------------
  const [filterOptions, setFilterOptions] = useState({
    years: [],
    stores: [],
    depts: [],
    wards: [],
    movtypes: [],
    cats: [],
    age_groups: [],
  });

  // ------------------------------
  // KPI STATE
  // ------------------------------
  const [kpis, setKpis] = useState({
    total_sales: 0,
    total_qty: 0,
    unique_docs: 0,
    avg_unit_price: 0,
    yoy: 0,
  });

  // ------------------------------
  // BUILD API FILTERS
  // ------------------------------
  const buildApiFilters = (filters) => {
    const { article, ...rest } = filters;
    return {
      ...rest,
      years: (filters.years || []).map((y) => Number(y)),
      article_query:
        article && article.trim() !== "" ? article.trim() : undefined,
    };
  };

  // ------------------------------
  // LOAD FILTER OPTIONS ON MOUNT
  // ------------------------------
  useEffect(() => {
    API.get("/filters")
      .then((res) => setFilterOptions(res.data))
      .catch((err) => console.error("Filter options error:", err));
  }, []);

  // ------------------------------
  // LOAD KPIs WHEN FILTERS CHANGE
  // ------------------------------
  useEffect(() => {
    const params = buildApiFilters(selectedFilters);

    API.get("/kpis", { params })
      .then((res) => setKpis(res.data))
      .catch((err) => console.error("KPI error:", err));
  }, [selectedFilters]);

  // ------------------------------
  // NUMBER FORMATTER
  // ------------------------------
  const formatNumber = (n) => {
    if (!n && n !== 0) return "—";
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "B";
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
    if (n >= 1_000) return (n / 1000).toFixed(1) + "K";
    return n.toLocaleString();
  };
  const formatFullNumber = (n) => {
    if (!n && n !== 0) return "";
    return n.toLocaleString();
  };

  // ------------------------------
  // LAYOUT STATE
  // ------------------------------
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: FiHome },
    { id: "inventory", label: "Inventory", icon: FiBox },
    { id: "reports", label: "Reports", icon: FiBarChart2 },
    { id: "orders", label: "Order Management", icon: FiShoppingBag },
    { id: "contact", label: "Contact", icon: FiMail },
    { id: "notifications", label: "Notification", icon: FiBell },
    { id: "chat", label: "Chat with Visitors", icon: FiMessageCircle },
    { id: "settings", label: "Settings", icon: FiSettings },
    { id: "help", label: "Get Help", icon: FiHelpCircle },
  ];

  const currentMenu =
    sidebarItems.find((m) => m.id === activeMenu) || sidebarItems[0];

  // RESET FILTERS
  const resetFilters = () => {
    setSelectedFilters({
      years: ["2019", "2022", "2023", "2024"],
      stores: [],
      depts: [],
      wards: [],
      movtypes: [],
      cats: [],
      age_groups: [],
      article: "",
    });
  };

  // ------------------------------
  // PAGE RENDER HELPER
  // ------------------------------
  const renderPage = () => {
    switch (activeMenu) {
      case "dashboard":
        return (
          <DashboardPage
            selectedFilters={selectedFilters}
            kpis={kpis}
            formatNumber={formatNumber}
            formatFullNumber={formatFullNumber} 
            filtersForCharts={buildApiFilters(selectedFilters)}
            onOpenFilters={() => setIsFilterModalOpen(true)}
          />
        );
      case "inventory":
        return <InventoryPage />;
      case "reports":
        return <ReportsPage />;
      case "orders":
        return <OrdersPage />;
      case "contact":
        return <ContactPage />;
      case "notifications":
        return <NotificationsPage />;
      case "chat":
        return <ChatPage />;
      case "settings":
        return <SettingsPage />;
      case "help":
        return <HelpPage />;
      default:
        return (
          <div className="placeholder-page">
            <h2>{currentMenu.label}</h2>
            <p>This page is under construction.</p>
          </div>
        );
    }
  };

  // ------------------------------
  // RENDER
  // ------------------------------
  return (
    <>
      <DashboardLayout
        sidebarItems={sidebarItems}
        activeMenu={activeMenu}
        onChangeMenu={setActiveMenu}
      >
        {renderPage()}
      </DashboardLayout>
      <FilterPanel
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filterOptions={filterOptions}
        selectedFilters={selectedFilters}
        setSelectedFilters={setSelectedFilters}
        onReset={resetFilters}
      />
    </>
  );
}

export default App;
