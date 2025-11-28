import React, { useMemo } from "react";
import MultiSelect from "./MultiSelect";
import "./FilterPanel.css";

function buildChipValue(values, maxItems = 2) {
  if (!values || values.length === 0) return "";
  if (values.length <= maxItems) return values.join(", ");
  return `${values.length} selected`;
}

export default function FilterPanel({
  isOpen,
  onClose,
  filterOptions,
  selectedFilters,
  setSelectedFilters,
  onReset,
}) {
  const chips = useMemo(() => {
    const f = selectedFilters;

    const list = [
      { key: "years", label: "Year", values: f.years?.map(String) || [] },
      { key: "stores", label: "Store", values: f.stores || [] },
      { key: "depts", label: "Department", values: f.depts || [] },
      { key: "wards", label: "Ward", values: f.wards || [] },
      { key: "movtypes", label: "Movement", values: f.movtypes || [] },
      { key: "cats", label: "Category", values: f.cats || [] },
      { key: "age_groups", label: "Age group", values: f.age_groups || [] },
    ];

    const chips = list
      .filter((x) => x.values && x.values.length > 0)
      .map((x) => ({
        ...x,
        text: `${x.label}: ${buildChipValue(x.values.map(String), x.key === "years" ? 3 : 2)}`,
      }));

    if (f.article && f.article.trim() !== "") {
      chips.push({
        key: "article",
        label: "Article",
        values: [f.article.trim()],
        text: `Article: "${f.article.trim()}"`,
      });
    }

    return chips;
  }, [selectedFilters]);

  const clearOne = (key) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [key]: key === "article" ? "" : [],
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="filters-modal-backdrop" onClick={onClose}>
      <div className="filters-modal filterpanel" onClick={(e) => e.stopPropagation()}>
        <div className="filters-modal-header filterpanel-header">
          <div>
            <h2 className="filterpanel-title">Filters</h2>
            <div className="filterpanel-subtitle">
              Refine charts and tables without holding Ctrl.
            </div>
          </div>

          <button className="icon-btn" onClick={onClose} aria-label="Close filters">
            ✕
          </button>
        </div>

        <div className="filterpanel-chips">
          {chips.length === 0 ? (
            <div className="filterpanel-chips-empty">No filters applied</div>
          ) : (
            <div className="filterpanel-chip-row">
              {chips.map((c) => (
                <button
                  key={c.key}
                  className="filterpanel-chip"
                  type="button"
                  onClick={() => clearOne(c.key)}
                  title="Click to clear"
                >
                  <span className="filterpanel-chip-text" dir="auto">{c.text}</span>
                  <span className="filterpanel-chip-x">×</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="filters-modal-body">
          <div className="filters-grid filterpanel-grid">
            <MultiSelect
              label="Year"
              options={(filterOptions.years || []).map(String)}
              value={selectedFilters.years || []}
              onChange={(years) =>
                setSelectedFilters((prev) => ({ ...prev, years }))
              }
              placeholder="Search years..."
              optionToLabel={(y) => y}
            />

            <MultiSelect
              label="Store"
              options={filterOptions.stores || []}
              value={selectedFilters.stores || []}
              onChange={(stores) =>
                setSelectedFilters((prev) => ({ ...prev, stores }))
              }
              placeholder="Search stores..."
              optionToLabel={(s) => String(s)}
            />

            <MultiSelect
              label="Department"
              options={filterOptions.depts || []}
              value={selectedFilters.depts || []}
              onChange={(depts) =>
                setSelectedFilters((prev) => ({ ...prev, depts }))
              }
              placeholder="Search departments..."
              optionToLabel={(d) => String(d)}
            />

            <MultiSelect
              label="Ward"
              options={filterOptions.wards || []}
              value={selectedFilters.wards || []}
              onChange={(wards) =>
                setSelectedFilters((prev) => ({ ...prev, wards }))
              }
              placeholder="Search wards..."
              optionToLabel={(w) => String(w)}
            />

            <MultiSelect
              label="Movement type"
              options={filterOptions.movtypes || []}
              value={selectedFilters.movtypes || []}
              onChange={(movtypes) =>
                setSelectedFilters((prev) => ({ ...prev, movtypes }))
              }
              placeholder="Search movement types..."
              optionToLabel={(m) => String(m)}
            />

            <MultiSelect
              label="Category"
              options={(filterOptions.cats || []).map(String)}
              value={(selectedFilters.cats || []).map(String)}
              onChange={(cats) =>
                setSelectedFilters((prev) => ({ ...prev, cats }))
              }
              placeholder="Search categories..."
              optionToLabel={(c) => c}
            />

            <MultiSelect
              label="Age group"
              options={filterOptions.age_groups || []}
              value={selectedFilters.age_groups || []}
              onChange={(age_groups) =>
                setSelectedFilters((prev) => ({ ...prev, age_groups }))
              }
              placeholder="Search age groups..."
              optionToLabel={(ag) => String(ag)}
            />

            <div className="filter-group filterpanel-article">
              <label>Article contains</label>
              <input
                className="filterpanel-input"
                type="text"
                value={selectedFilters.article}
                onChange={(e) =>
                  setSelectedFilters((prev) => ({
                    ...prev,
                    article: e.target.value,
                  }))
                }
                placeholder="Type part of the article name/code..."
              />
              <div className="filterpanel-help">
                Tip: partial match, case-insensitive.
              </div>
            </div>
          </div>

          <div className="filters-actions filterpanel-actions">
            <button className="secondary-btn" onClick={onReset}>
              Reset
            </button>
            <button className="primary-btn" onClick={onClose}>
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
