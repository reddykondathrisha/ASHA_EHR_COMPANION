import React, { useState } from "react";
import { FiSearch, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const Table = ({
  columns = [], // Array of { key, header, render }
  data = [],
  pageSize = 8,
  searchPlaceholder = "Search table records...",
  emptyMessage = "No records found matching query.",
  children,
}) => {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  if (children) {
    return (
      <div style={containerStyle} className="no-print">
        <div style={tableWrapperStyle} className="table-responsive">
          <table style={tableStyle}>{children}</table>
        </div>
      </div>
    );
  }

  // Search filtering
  const filteredData = data.filter((row) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return Object.values(row).some(
      (val) => val && String(val).toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const currentData = filteredData.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div style={containerStyle} className="no-print">
      {/* Search Header */}
      <div style={searchHeaderStyle}>
        <div style={searchBoxStyle}>
          <FiSearch style={searchIconStyle} />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            style={searchInputStyle}
          />
        </div>
        <span style={countTagStyle}>
          Showing {currentData.length} of {filteredData.length} Records
        </span>
      </div>

      {/* Table Container */}
      <div style={tableWrapperStyle} className="table-responsive">
        <table style={tableStyle}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key || col.header} style={thStyle}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={emptyTdStyle}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              currentData.map((row, idx) => (
                <tr key={row._id || idx} style={trStyle}>
                  {columns.map((col) => (
                    <td key={col.key || col.header} style={tdStyle}>
                      {col.render ? col.render(row) : row[col.key] || "N/A"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div style={paginationStyle}>
          <button
            style={{
              ...pageBtnStyle,
              opacity: page === 1 ? 0.5 : 1,
              cursor: page === 1 ? "not-allowed" : "pointer",
            }}
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
          >
            <FiChevronLeft style={{ marginRight: 4 }} /> Previous
          </button>
          <span style={pageInfoStyle}>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </span>
          <button
            style={{
              ...pageBtnStyle,
              opacity: page === totalPages ? 0.5 : 1,
              cursor: page === totalPages ? "not-allowed" : "pointer",
            }}
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
          >
            Next <FiChevronRight style={{ marginLeft: 4 }} />
          </button>
        </div>
      )}
    </div>
  );
};

const containerStyle = {
  backgroundColor: "#FFFFFF",
  borderRadius: "12px",
  border: "1px solid #ECEFF1",
  boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
  overflow: "hidden",
  marginBottom: "20px",
};

const searchHeaderStyle = {
  padding: "16px 20px",
  backgroundColor: "#FAFAFA",
  borderBottom: "1px solid #ECEFF1",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "12px",
};

const searchBoxStyle = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  width: "320px",
  maxWidth: "100%",
};

const searchIconStyle = {
  position: "absolute",
  left: "12px",
  color: "#1976D2",
  fontSize: "16px",
};

const searchInputStyle = {
  width: "100%",
  padding: "8px 12px 8px 36px",
  borderRadius: "8px",
  border: "1px solid #CFD8DC",
  fontSize: "13px",
  backgroundColor: "#FFFFFF",
  outline: "none",
};

const countTagStyle = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#546E7A",
};

const tableWrapperStyle = {
  overflowX: "auto",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left",
  fontSize: "14px",
};

const thStyle = {
  backgroundColor: "#E3F2FD",
  color: "#0D47A1",
  padding: "14px 16px",
  fontWeight: "700",
  borderBottom: "2px solid #CFD8DC",
  whiteSpace: "nowrap",
  position: "sticky",
  top: 0,
};

const trStyle = {
  borderBottom: "1px solid #ECEFF1",
  transition: "backgroundColor 0.15s ease",
};

const tdStyle = {
  padding: "14px 16px",
  color: "#263238",
  verticalAlign: "middle",
};

const emptyTdStyle = {
  padding: "30px",
  textAlign: "center",
  color: "#78909C",
  fontSize: "14px",
};

const paginationStyle = {
  padding: "12px 20px",
  backgroundColor: "#FAFAFA",
  borderTop: "1px solid #ECEFF1",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const pageBtnStyle = {
  padding: "6px 14px",
  borderRadius: "6px",
  border: "1px solid #CFD8DC",
  backgroundColor: "#FFFFFF",
  color: "#1976D2",
  fontSize: "12px",
  fontWeight: "700",
  display: "inline-flex",
  alignItems: "center",
};

const pageInfoStyle = {
  fontSize: "13px",
  color: "#546E7A",
};

export default Table;
