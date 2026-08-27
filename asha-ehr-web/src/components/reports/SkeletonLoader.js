import React from "react";

const SkeletonLoader = () => {
  return (
    <div style={styles.container}>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200px 0; }
          100% { background-position: 200px 0; }
        }
        .skeleton-box {
          background: linear-gradient(90deg, #F0F4F8 25%, #E2E8F0 37%, #F0F4F8 63%);
          background-size: 400px 100%;
          animation: shimmer 1.4s ease infinite;
          border-radius: 8px;
        }
      `}</style>

      {/* Header Skeleton */}
      <div style={styles.headerSkeleton}>
        <div className="skeleton-box" style={{ width: "250px", height: "36px", marginBottom: "10px" }} />
        <div className="skeleton-box" style={{ width: "380px", height: "18px", marginBottom: "20px" }} />
        <div className="skeleton-box" style={{ width: "100%", height: "90px" }} />
      </div>

      {/* Cards Grid Skeleton */}
      <div style={styles.cardsGrid}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={styles.cardSkeleton}>
            <div className="skeleton-box" style={{ width: "42px", height: "42px", borderRadius: "10px", marginBottom: "14px" }} />
            <div className="skeleton-box" style={{ width: "80px", height: "32px", marginBottom: "8px" }} />
            <div className="skeleton-box" style={{ width: "120px", height: "14px", marginBottom: "12px" }} />
            <div className="skeleton-box" style={{ width: "100%", height: "4px" }} />
          </div>
        ))}
      </div>

      {/* Charts Grid Skeleton */}
      <div style={styles.chartsGrid}>
        <div style={styles.chartSkeleton}>
          <div className="skeleton-box" style={{ width: "180px", height: "20px", marginBottom: "16px" }} />
          <div className="skeleton-box" style={{ width: "100%", height: "240px" }} />
        </div>
        <div style={styles.chartSkeleton}>
          <div className="skeleton-box" style={{ width: "180px", height: "20px", marginBottom: "16px" }} />
          <div className="skeleton-box" style={{ width: "100%", height: "240px" }} />
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: "24px",
    background: "#F4F8FC",
    minHeight: "100vh",
  },
  headerSkeleton: {
    marginBottom: "28px",
  },
  cardsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "28px",
  },
  cardSkeleton: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
  },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
    gap: "20px",
  },
  chartSkeleton: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
  },
};

export default SkeletonLoader;
