import React, { useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import {
  FiCheckSquare,
  FiMapPin,
  FiCheckCircle,
  FiUserCheck,
} from "react-icons/fi";

const CommandCenterTaskBoard = ({ tasks = [] }) => {
  const [activeTab, setActiveTab] = useState("all");
  const [completedMap, setCompletedMap] = useState({});

  const taskList = tasks.map(t => ({
    ...t,
    status: completedMap[t.id] !== undefined ? (completedMap[t.id] ? "completed" : "pending") : (t.status || "pending")
  }));

  const toggleTaskStatus = (id) => {
    setCompletedMap((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const filteredTasks = taskList.filter((t) => {
    if (activeTab === "completed") return t.status === "completed";
    if (activeTab === "pending") return t.status === "pending";
    return true;
  });

  const completedCount = taskList.filter((t) => t.status === "completed").length;
  const pendingCount = taskList.filter((t) => t.status === "pending").length;

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <FiCheckSquare style={{ fontSize: "18px", color: "#1976D2" }} />
          <div>
            <h3 style={styles.title}>Today's Operational Task Execution Board</h3>
            <p style={styles.sub}>ASHA daily workflow management across sub-center villages</p>
          </div>
        </div>

        <div style={styles.tabsRow}>
          <button
            style={{
              ...styles.tabBtn,
              backgroundColor: activeTab === "all" ? "#1976D2" : "#ECEFF1",
              color: activeTab === "all" ? "#FFFFFF" : "#37474F",
            }}
            onClick={() => setActiveTab("all")}
          >
            All Tasks ({taskList.length})
          </button>
          <button
            style={{
              ...styles.tabBtn,
              backgroundColor: activeTab === "pending" ? "#FF9800" : "#ECEFF1",
              color: activeTab === "pending" ? "#FFFFFF" : "#37474F",
            }}
            onClick={() => setActiveTab("pending")}
          >
            Pending ({pendingCount})
          </button>
          <button
            style={{
              ...styles.tabBtn,
              backgroundColor: activeTab === "completed" ? "#4CAF50" : "#ECEFF1",
              color: activeTab === "completed" ? "#FFFFFF" : "#37474F",
            }}
            onClick={() => setActiveTab("completed")}
          >
            Completed ({completedCount})
          </button>
        </div>
      </div>

      <div style={styles.taskList}>
        {filteredTasks.map((t) => (
          <div
            key={t.id}
            style={{
              ...styles.taskItem,
              backgroundColor: t.status === "completed" ? "#F1F8E9" : "#FFFFFF",
              borderColor: t.status === "completed" ? "#C8E6C9" : "#ECEFF1",
            }}
          >
            <input
              type="checkbox"
              checked={t.status === "completed"}
              onChange={() => toggleTaskStatus(t.id)}
              style={styles.checkbox}
            />

            <div style={styles.taskContent}>
              <div style={styles.taskMeta}>
                <span style={styles.catBadge}>{t.category}</span>
                <span style={styles.villageTag}>
                  <FiMapPin style={{ marginRight: "3px" }} /> {t.village}
                </span>
                <span
                  style={{
                    ...styles.prioBadge,
                    backgroundColor: t.priority === "High" ? "#FFEBEE" : "#FFF3E0",
                    color: t.priority === "High" ? "#C62828" : "#E65100",
                  }}
                >
                  {t.priority} Priority
                </span>
              </div>
              <span
                style={{
                  ...styles.taskTitle,
                  textDecoration: t.status === "completed" ? "line-through" : "none",
                  color: t.status === "completed" ? "#546E7A" : "#0D47A1",
                }}
              >
                {t.title}
              </span>
            </div>

            <Button
              variant={t.status === "completed" ? "success" : "outline"}
              size="sm"
              icon={t.status === "completed" ? <FiCheckCircle /> : <FiUserCheck />}
              onClick={() => toggleTaskStatus(t.id)}
              style={{ padding: "4px 10px", fontSize: "11.5px" }}
            >
              {t.status === "completed" ? "Done" : "Mark Complete"}
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
};

const styles = {
  card: {
    padding: "20px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "1px solid #ECEFF1",
    flexWrap: "wrap",
    gap: "12px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    fontSize: "15.5px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  sub: {
    fontSize: "11.5px",
    color: "#78909C",
    margin: 0,
  },
  tabsRow: {
    display: "flex",
    gap: "6px",
  },
  tabBtn: {
    border: "none",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  taskItem: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "12px 16px",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
  },
  checkbox: {
    width: "18px",
    height: "18px",
    accentColor: "#4CAF50",
    cursor: "pointer",
  },
  taskContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  taskMeta: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  catBadge: {
    fontSize: "10.5px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  villageTag: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#546E7A",
    backgroundColor: "#ECEFF1",
    padding: "2px 6px",
    borderRadius: "4px",
    display: "inline-flex",
    alignItems: "center",
  },
  prioBadge: {
    fontSize: "10px",
    fontWeight: "800",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  taskTitle: {
    fontSize: "13.5px",
    fontWeight: "700",
  },
};

export default CommandCenterTaskBoard;
