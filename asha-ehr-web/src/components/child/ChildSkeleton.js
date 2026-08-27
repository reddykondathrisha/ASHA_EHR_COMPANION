import React from "react";

const ChildSkeleton = () => {
  return (
    <div style={styles.container}>
      {/* KPI skeleton */}
      <div style={styles.kpiGrid}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={styles.kpiCard}>
            <div style={styles.skeletonBox(60, 14)} />
            <div style={{ ...styles.skeletonBox(80, 28), margin: "12px 0 6px 0" }} />
            <div style={styles.skeletonBox(100, 12)} />
          </div>
        ))}
      </div>

      {/* Filter skeleton */}
      <div style={styles.filterCard}>
        <div style={styles.skeletonBox(200, 18)} />
        <div style={{ ...styles.skeletonBox("100%", 40), marginTop: "14px" }} />
      </div>

      {/* Table skeleton */}
      <div style={styles.tableCard}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={styles.tableRow}>
            <div style={styles.skeletonBox(140, 20)} />
            <div style={styles.skeletonBox(80, 20)} />
            <div style={styles.skeletonBox(90, 20)} />
            <div style={styles.skeletonBox(100, 20)} />
            <div style={styles.skeletonBox(120, 20)} />
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: "10px 0",
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  kpiCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    border: "1px solid #ECEFF1",
  },
  filterCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    border: "1px solid #ECEFF1",
    marginBottom: "20px",
  },
  tableCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    border: "1px solid #ECEFF1",
  },
  tableRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "14px 0",
    borderBottom: "1px solid #ECEFF1",
  },
  skeletonBox: (width, height) => ({
    width: typeof width === "number" ? `${width}px` : width,
    height: `${height}px`,
    backgroundColor: "#E0E0E0",
    borderRadius: "6px",
    animation: "pulse 1.5s infinite ease-in-out",
  }),
};

export default ChildSkeleton;
