import React, { useMemo, useState } from "react";
import "./MultiSelect.css";

/**
 * MultiSelect
 * - Checkbox-based multi-select with search + select all/clear.
 * - Keeps values as primitives (string/number) to match backend params.
 */
export default function MultiSelect({
  label,
  options = [],
  value = [],
  onChange,
  placeholder = "Search...",
  optionToLabel = (x) => String(x),
  dense = false,
}) {
  const [query, setQuery] = useState("");
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);

  const valueSet = useMemo(() => new Set(value), [value]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = options;

    if (q) {
      list = list.filter((opt) => optionToLabel(opt).toLowerCase().includes(q));
    }
    if (showSelectedOnly) {
      list = list.filter((opt) => valueSet.has(opt));
    }
    return list;
  }, [options, query, showSelectedOnly, valueSet, optionToLabel]);

  const orderedSelected = useMemo(() => {
    // maintain stable ordering based on the master option list
    const sel = valueSet;
    return options.filter((opt) => sel.has(opt));
  }, [options, valueSet]);

  const toggle = (opt) => {
    const next = valueSet.has(opt)
      ? value.filter((v) => v !== opt)
      : [...orderedSelected, opt];

    // ensure uniqueness + keep order by options
    const nextSet = new Set(next);
    const ordered = options.filter((o) => nextSet.has(o));
    onChange(ordered);
  };

  const selectAll = () => {
    onChange(options.slice());
  };

  const clear = () => {
    onChange([]);
  };

  return (
    <div className={`ms-root ${dense ? "ms-dense" : ""}`}>
      <div className="ms-label-row">
        <div className="ms-label">{label}</div>
        <div className="ms-count">{value.length}</div>
      </div>

      <div className="ms-toolbar">
        <div className="ms-search-wrap">
          <input
            className="ms-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
          />
        </div>

        <div className="ms-toolbar-actions">
          <button type="button" className="ms-link" onClick={selectAll}>
            Select all
          </button>
          <span className="ms-dot">•</span>
          <button type="button" className="ms-link" onClick={clear}>
            Clear
          </button>
        </div>
      </div>

      <div className="ms-subtoolbar">
        <label className="ms-toggle">
          <input
            type="checkbox"
            checked={showSelectedOnly}
            onChange={(e) => setShowSelectedOnly(e.target.checked)}
          />
          <span>Only selected</span>
        </label>

        <div className="ms-hint">
          {filteredOptions.length} shown
        </div>
      </div>

      <div className="ms-list" role="listbox" aria-label={label}>
        {filteredOptions.length === 0 ? (
          <div className="ms-empty">No matches</div>
        ) : (
          filteredOptions.map((opt) => {
            const checked = valueSet.has(opt);
            return (
              <label key={String(opt)} className={`ms-item ${checked ? "is-checked" : ""}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(opt)}
                />
                <span className="ms-item-text" dir="auto">
                  {optionToLabel(opt)}
                </span>
              </label>
            );
          })
        )}
      </div>
    </div>
  );
}
