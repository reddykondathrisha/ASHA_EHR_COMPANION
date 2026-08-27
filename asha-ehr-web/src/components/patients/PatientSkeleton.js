import React from "react";

const PatientSkeleton = () => {
  return (
    <div style={styles.container}>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200px 0; }
          100% { background-position: 200px 0; }
        }
        .patient-sk-box {
          background: linear-gradient(90deg, #F0F4F8 25%, #E2E8F0 37%, #F0F4F8 63%);
          background-size: 400px 100%;
          animation: shimmer 1.4s ease infinite;
          border-radius: 8px;
        }
      `}</style>

      {/* Header Skeleton */}
      <div style={styles.headerSkeleton}>
        <div className="patient-sk-box" style={{ width: "260px", height: "36px", marginBottom: "8px" }} />
        <div className="patient-sk-box" style={{ width: "380px", height: "18px", marginBottom: "20px" }} />
        <div className="patient-sk-box" style={{ width: "100%", height: "80px" }} />
      </div>

      {/* Stat Cards Skeleton */}
      <div style={styles.cardsGrid}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={styles.cardSkeleton}>
            <div className="patient-sk-box" style={{ width: "44px", height: "44px", borderRadius: "12px", marginBottom: "12px" }} />
            <div className="patient-sk-box" style={{ width: "90px", height: "32px", marginBottom: "8px" }} />
            <div className="patient-sk-box" style={{ width: "130px", height: "14px", marginBottom: "12px" }} />
            <div className="patient-sk-box" style={{ width: "100%", height: "4px" }} />
          </div>
        ))}
      </div>

      {/* Table Skeleton */}
      <div style={styles.tableSkeleton}>
        <div className="patient-sk-box" style={{ width: "200px", height: "24px", marginBottom: "18px" }} />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="patient-sk-box" style={{ width: "100%", height: "48px", marginBottom: "10px" }} />
        ))}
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
  tableSkeleton: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
  },
};

export default PatientSkeleton;
