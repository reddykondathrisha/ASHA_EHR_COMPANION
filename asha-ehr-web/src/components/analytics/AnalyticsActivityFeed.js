import React from "react";
import Card from "../ui/Card";
import {
  FiClock,
  FiUserPlus,
  FiShield,
  FiHeart,
  FiVideo,
  FiCpu,
} from "react-icons/fi";

const AnalyticsActivityFeed = () => {
  const activities = [
    {
      title: "New Patient Registered",
      desc: "Radhika Sharma (Age: 32) registered in Sakibanda village.",
      time: "10 mins ago",
      icon: <FiUserPlus />,
      color: "#1976D2",
      bg: "#E3F2FD",
    },
    {
      title: "Vaccination Completed",
      desc: "Child Aarav Kumar received Pentavalent-1 and OPV dosage.",
      time: "25 mins ago",
      icon: <FiShield />,
      color: "#4CAF50",
      bg: "#E8F5E9",
    },
    {
      title: "High-Risk ANC Checkup Logged",
      desc: "Sunita Devi (BP: 145/95 mmHg) ANC visit recorded.",
      time: "45 mins ago",
      icon: <FiHeart />,
      color: "#E91E63",
      bg: "#FCE4EC",
    },
    {
      title: "AI Risk Prediction Generated",
      desc: "High Risk result generated for Ramesh Kumar (Diabetes 210 mg/dL).",
      time: "1 hour ago",
      icon: <FiCpu />,
      color: "#0D47A1",
      bg: "#E1F5FE",
    },
    {
      title: "Telemedicine Consultation Done",
      desc: "Dr. Anjali Rao conducted video call with Meena Kumari.",
      time: "2 hours ago",
      icon: <FiVideo />,
      color: "#009688",
      bg: "#E0F2F1",
    },
  ];

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <FiClock style={{ fontSize: "18px", color: "#1976D2" }} />
        <h3 style={styles.title}>Live Clinical Activity Stream</h3>
      </div>

      <div style={styles.list}>
        {activities.map((item, i) => (
          <div key={i} style={styles.item}>
            <div
              style={{
                ...styles.iconBadge,
                backgroundColor: item.bg,
                color: item.color,
              }}
            >
              {item.icon}
            </div>
            <div style={styles.content}>
              <div style={styles.topRow}>
                <span style={styles.itemTitle}>{item.title}</span>
                <span style={styles.time}>{item.time}</span>
              </div>
              <p style={styles.desc}>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

const styles = {
  card: {
    padding: "20px",
    height: "100%",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "1px solid #ECEFF1",
  },
  title: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  item: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
  },
  iconBadge: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    flexShrink: 0,
  },
  content: {
    flex: 1,
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2px",
  },
  itemTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#0D47A1",
  },
  time: {
    fontSize: "10.5px",
    color: "#90A4AE",
    fontWeight: "600",
  },
  desc: {
    fontSize: "12px",
    color: "#546E7A",
    margin: 0,
    lineHeight: "1.3",
  },
};

export default AnalyticsActivityFeed;
