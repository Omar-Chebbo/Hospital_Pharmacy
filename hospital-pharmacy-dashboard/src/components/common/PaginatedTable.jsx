import React, { useState, useEffect } from "react";
import API from "../../api";

export default function PaginatedTable({ filters }) {
  const [rows, setRows] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [offset, setOffset] = useState(0);
  const limit = 1000;

  // Load first page on filters change
  useEffect(() => {
    const load = async () => {
      try {
        const params = { ...filters, offset: 0, limit };
        const res = await API.get("/table", { params });

        setRows(res.data.rows || []);
        setTotalRows(res.data.total_rows || 0);
        setOffset(0);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [filters]);

  // Load page on offset change
  useEffect(() => {
    const loadPage = async () => {
      try {
        const params = { ...filters, offset, limit };
        const res = await API.get("/table", { params });

        setRows(res.data.rows || []);
        setTotalRows(res.data.total_rows || 0);
      } catch (err) {
        console.error(err);
      }
    };
    loadPage();
  }, [offset, filters]);

  const nextPage = () => {
    if (offset + limit < totalRows) setOffset(offset + limit);
  };
  const prevPage = () => {
    if (offset > 0) setOffset(offset - limit);
  };

  const columns = rows.length ? Object.keys(rows[0]) : [];

  return (
    // ROOT of the table component – obey parent width
    <div
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth:0,
        overflowX: "hidden",
      }}
    >
      {/* SCROLL BOX */}
      <div
        style={{
          width: "100%",        // ✅ add
          maxWidth: "100%",     // ✅ add
          minWidth: 0,
          maxHeight: "520px",
          overflowY: "auto", // vertical scroll
          overflowX: "auto", // horizontal scroll
          border: "1px solid #ddd",
          borderRadius: "12px",
          background: "white",
          boxShadow: "0 16px 40px rgba(15, 23, 42, 0.06)",
        }}
      >
        <table
          style={{
            
            width: "100%", 
            minWidth: "max-content", 
            borderCollapse: "collapse",
            tableLayout: "auto",
            whiteSpace: "nowrap",
            fontSize: "13px",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <thead>
            <tr
              style={{
                position: "sticky",
                top: 0,
                background: "#f8f9fa",
                zIndex: 10,
                borderBottom: "1px solid #ddd",
              }}
            >
              {columns.map((col, idx) => (
                <th
                  key={col}
                  style={{
                    padding: "6px 10px",
                    fontWeight: 600,
                    borderRight: "1px solid #eee",
                    background: "#f8f9fa",
                    textAlign: "left",

                    // freeze first column
                    position: idx === 0 ? "sticky" : "static",
                    left: idx === 0 ? 0 : "auto",
                    zIndex: idx === 0 ? 15 : 10,
                    backgroundColor: "#f8f9fa",
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, ri) => (
              <tr
                key={ri}
                style={{
                  borderBottom: "1px solid #eee",
                  background: ri % 2 === 0 ? "#fafafa" : "white",
                }}
              >
                {columns.map((col, ci) => (
                  <td
                    key={col}
                    style={{
                      padding: "6px 10px",
                      borderRight: "1px solid #f5f5f5",
                      whiteSpace: "nowrap",

                      // freeze first column
                      position: ci === 0 ? "sticky" : "static",
                      left: ci === 0 ? 0 : "auto",
                      zIndex: ci === 0 ? 10 : 1,
                      background:
                        ci === 0
                          ? ri % 2 === 0
                            ? "#fafafa"
                            : "white"
                          : "inherit",
                    }}
                  >
                    {row[col] !== null ? row[col].toString() : ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div
        style={{
          marginTop: "15px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <button
          onClick={prevPage}
          disabled={offset === 0}
          style={{
            padding: "6px 14px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            background: offset === 0 ? "#eee" : "white",
            cursor: offset === 0 ? "not-allowed" : "pointer",
          }}
        >
          ◀ Previous
        </button>

        <span style={{ fontWeight: 600 }}>
          Showing{" "}
          <span style={{ color: "#0073e6" }}>
            {totalRows === 0 ? 0 : offset + 1} –{" "}
            {Math.min(offset + limit, totalRows)}
          </span>{" "}
          of{" "}
          <span style={{ color: "#0073e6" }}>
            {totalRows.toLocaleString()}
          </span>
        </span>

        <button
          onClick={nextPage}
          disabled={offset + limit >= totalRows}
          style={{
            padding: "6px 14px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            background: offset + limit >= totalRows ? "#eee" : "white",
            cursor:
              offset + limit >= totalRows ? "not-allowed" : "pointer",
          }}
        >
          Next ▶
        </button>
      </div>
    </div>
  );
}
