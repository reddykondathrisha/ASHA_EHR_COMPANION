import React from "react";

const DashboardSkeleton = () => {
  return (
    <div style={styles.container}>
      {/* Header Skeleton */}
      <div style={styles.headerSkeleton}>
        <div style={styles.skeletonBox(280, 24)} />
        <div style={{ ...styles.skeletonBox(380, 16), marginTop: "10px" }} />
      </div>

      {/* Search Skeleton */}
      <div style={{ ...styles.skeletonBox("100%", 48), marginBottom: "24px" }} />

      {/* KPI Cards Skeleton */}
      <div style={styles.kpiGrid}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} style={styles.kpiCard}>
            <div style={styles.skeletonBox(100, 14)} />
            <div style={{ ...styles.skeletonBox(60, 32), margin: "12px 0 6px 0" }} />
            <div style={styles.skeletonBox(120, 12)} />
          </div>
        ))}
      </div>

      {/* Quick Actions Skeleton */}
      <div style={{ ...styles.skeletonBox("100%", 160), marginBottom: "24px" }} />

      {/* Charts Skeleton */}
      <div style={styles.chartGrid}>
        <div style={{ ...styles.skeletonBox("100%", 280) }} />
        <div style={{ ...styles.skeletonBox("100%", 280) }} />
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: "10px 0",
  },
  headerSkeleton: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "28px",
    marginBottom: "24px",
    border: "1px solid #ECEFF1",
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  kpiCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    border: "1px solid #ECEFF1",
  },
  chartGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },
  skeletonBox: (width, height) => ({
    width: typeof width === "number" ? `${width}px` : width,
    height: `${height}px`,
    backgroundColor: "#E0E0E0",
    borderRadius: "8px",
    animation: "pulse 1.5s infinite ease-in-out",
  }),
};

export default DashboardSkeleton;
