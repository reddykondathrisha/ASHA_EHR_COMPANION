import React from "react";
import { FiUserPlus, FiHeart, FiSmile, FiVideo, FiClock, FiActivity } from "react-icons/fi";

const ActivityTimeline = ({
  recentActivities = [],
  patients = [],
  mothers = [],
  children = [],
  consultations = [],
}) => {
  const events = [];

  if (recentActivities.length > 0) {
    recentActivities.forEach((act, idx) => {
      let icon = <FiUserPlus style={{ color: "#1976D2" }} />;
      let bgColor = "#E3F2FD";
      let dotColor = "#1976D2";

      if (act.module === "Maternal") {
        icon = <FiHeart style={{ color: "#C2185B" }} />;
        bgColor = "#FCE4EC";
        dotColor = "#C2185B";
      } else if (act.module === "Child") {
        icon = <FiSmile style={{ color: "#2E7D32" }} />;
        bgColor = "#E8F5E9";
        dotColor = "#2E7D32";
      } else if (act.module === "Home Visits" || act.module === "Home Visit" || act.module === "Telemedicine") {
        icon = <FiVideo style={{ color: "#0097A7" }} />;
        bgColor = "#E0F7FA";
        dotColor = "#0097A7";
      }

      events.push({
        id: act.id || `act_${idx}`,
        title: act.title,
        sub: act.detail,
        dateStr: act.timestamp || new Date().toISOString(),
        icon,
        bgColor,
        dotColor,
      });
    });
  } else {
    patients.slice(0, 3).forEach((p) => {
      events.push({
        id: `pat_${p._id}`,
        type: "patient",
        title: `Patient Registered: ${p.fullName || p.name || "Patient"}`,
        sub: `Village: ${p.village || "Sub-Center"} • ID: ${p.patientId || "N/A"}`,
        dateStr: p.createdAt || new Date().toISOString(),
        icon: <FiUserPlus style={{ color: "#1976D2" }} />,
        bgColor: "#E3F2FD",
        dotColor: "#1976D2",
      });
    });

    mothers.slice(0, 3).forEach((m) => {
      events.push({
        id: `mat_${m._id}`,
        type: "maternal",
        title: `ANC Record: ${m.motherName || m.name || "Mother"}`,
        sub: `Village: ${m.village || "Sub-Center"} • EDD: ${m.edd || "Pending"}`,
        dateStr: m.createdAt || new Date().toISOString(),
        icon: <FiHeart style={{ color: "#C2185B" }} />,
        bgColor: "#FCE4EC",
        dotColor: "#C2185B",
      });
    });

    children.slice(0, 3).forEach((c) => {
      events.push({
        id: `child_${c._id}`,
        type: "child",
        title: `Child Registered: ${c.childName || "Child"}`,
        sub: `Mother: ${c.motherName || "N/A"} • Vaccination: ${c.vaccinationStatus || "Pending"}`,
        dateStr: c.createdAt || new Date().toISOString(),
        icon: <FiSmile style={{ color: "#2E7D32" }} />,
        bgColor: "#E8F5E9",
        dotColor: "#2E7D32",
      });
    });
  }

  events.sort((a, b) => new Date(b.dateStr) - new Date(a.dateStr));
  const recentEvents = events.slice(0, 6);

  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Recently";
    const diffMin = Math.floor((new Date() - date) / (1000 * 60));

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays <= 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  };

  return (
    <div style={styles.card} className="no-print glass-card animate-slide-up">
      <div style={styles.header}>
        <div style={styles.headerTitleGroup}>
          <FiActivity style={{ color: "#1976D2", fontSize: 20 }} />
          <h3 style={styles.title}>Recent System Activity Timeline</h3>
        </div>
        <span style={styles.badge}>{recentEvents.length} Recent Events</span>
      </div>

      {recentEvents.length === 0 ? (
        <div style={styles.empty}>No recent activities recorded yet.</div>
      ) : (
        <div style={styles.timelineContainer}>
          <div style={styles.verticalLine} />

          {recentEvents.map((item, idx) => (
            <div key={item.id || idx} style={styles.item} className="hover-lift">
              <div style={{ ...styles.timelineDot, backgroundColor: item.dotColor }} />
              
              <div style={{ ...styles.iconWrapper, backgroundColor: item.bgColor }}>
                {item.icon}
              </div>
              <div style={styles.content}>
                <div style={styles.itemTitle}>{item.title}</div>
                <div style={styles.itemSub}>{item.sub}</div>
              </div>
              <div style={styles.timeTag}>
                <FiClock style={{ marginRight: 4, fontSize: 11, color: "#1565C0" }} />
                {formatTimeAgo(item.dateStr)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    marginBottom: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  title: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  badge: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#1565C0",
    backgroundColor: "#E3F2FD",
    padding: "4px 12px",
    borderRadius: "20px",
  },
  empty: {
    color: "#78909C",
    fontSize: "14px",
    padding: "24px 0",
    textAlign: "center",
  },
  timelineContainer: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    paddingLeft: "10px",
  },
  verticalLine: {
    position: "absolute",
    top: "14px",
    bottom: "14px",
    left: "14px",
    width: "2px",
    backgroundColor: "#E0E0E0",
    zIndex: 0,
  },
  item: {
    display: "flex",
    alignItems: "center",
    padding: "14px 16px",
    borderRadius: "14px",
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    border: "1px solid rgba(227, 242, 253, 0.8)",
    position: "relative",
    zIndex: 1,
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  timelineDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    position: "absolute",
    left: "-14px",
    boxShadow: "0 0 0 3px #FFFFFF",
  },
  iconWrapper: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    marginRight: "14px",
    flexShrink: 0,
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  },
  content: {
    flex: 1,
  },
  itemTitle: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#1A2533",
  },
  itemSub: {
    fontSize: "12px",
    color: "#78909C",
    marginTop: "2px",
    fontWeight: "500",
  },
  timeTag: {
    fontSize: "11px",
    color: "#1565C0",
    fontWeight: "700",
    backgroundColor: "#E3F2FD",
    padding: "4px 10px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
    marginLeft: "12px",
  },
};

export default ActivityTimeline;
