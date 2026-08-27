import React from "react";
import Card from "../ui/Card";
import {
  FiAlertOctagon,
  FiHeart,
  FiShield,
  FiCpu,
  FiClock,
} from "react-icons/fi";

const AnalyticsAlertsPanel = () => {
  const alerts = [
    {
      title: "High-Risk Pregnancy Flag",
      desc: "Sunita Devi (BP: 145/95 mmHg, Hb: 9.8 g/dL) needs PHC MO referral.",
      prio: "Critical",
      prioBg: "#FFEBEE",
      prioColor: "#C62828",
      icon: <FiHeart />,
    },
    {
      title: "Vaccination Doses Overdue",
      desc: "12 children pending Pentavalent & OPV booster immunizations.",
      prio: "High",
      prioBg: "#FFF3E0",
      prioColor: "#E65100",
      icon: <FiShield />,
    },
    {
      title: "AI High-Risk Diabetes Alert",
      desc: "Ramesh Kumar identified with Fasting Sugar 210 mg/dL.",
      prio: "High",
      prioBg: "#FFF3E0",
      prioColor: "#E65100",
      icon: <FiCpu />,
    },
    {
      title: "Offline Records Sync Pending",
      desc: "3 patient records recorded offline waiting for internet sync.",
      prio: "Medium",
      prioBg: "#E1F5FE",
      prioColor: "#0288D1",
      icon: <FiClock />,
    },
  ];

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <FiAlertOctagon style={{ fontSize: "18px", color: "#F44336" }} />
        <h3 style={styles.title}>Critical Healthcare System Alerts</h3>
      </div>

      <div style={styles.list}>
        {alerts.map((item, i) => (
          <div key={i} style={styles.item}>
            <div style={styles.topRow}>
              <span style={styles.alertTitle}>
                {item.icon} {item.title}
              </span>
              <span
                style={{
                  ...styles.prioBadge,
                  backgroundColor: item.prioBg,
                  color: item.prioColor,
                }}
              >
                {item.prio}
              </span>
            </div>
            <p style={styles.desc}>{item.desc}</p>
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
    color: "#C62828",
    margin: 0,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  item: {
    backgroundColor: "#FFF8F8",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #FFEBEE",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "4px",
  },
  alertTitle: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#C62828",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  prioBadge: {
    fontSize: "10px",
    fontWeight: "800",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  desc: {
    fontSize: "12px",
    color: "#546E7A",
    margin: 0,
    lineHeight: "1.3",
  },
};

export default AnalyticsAlertsPanel;
