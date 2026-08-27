import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import AppLayout from "../components/ui/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Toast from "../components/ui/Toast";
import Loader from "../components/ui/Loader";
import {
  FiBell,
  FiSearch,
  FiCheckCircle,
  FiTrash2,
  FiShield,
  FiHeart,
  FiAlertTriangle,
  FiClock,
  FiBarChart2,
  FiSmile,
  FiCpu,
  FiCheckSquare,
  FiVideo,
  FiMapPin,
  FiUser,
  FiArrowRight,
  FiRefreshCw,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const CATEGORY_MAP = {
  Vaccination: { icon: <FiShield />, color: "#1976D2", bg: "#E3F2FD" },
  Maternal: { icon: <FiHeart />, color: "#E91E63", bg: "#FCE4EC" },
  Emergency: { icon: <FiAlertTriangle />, color: "#F44336", bg: "#FFEBEE" },
  "Offline Sync": { icon: <FiClock />, color: "#FF9800", bg: "#FFF3E0" },
  Reports: { icon: <FiBarChart2 />, color: "#9C27B0", bg: "#F3E5F5" },
  "Child Health": { icon: <FiSmile />, color: "#4CAF50", bg: "#E8F5E9" },
  "AI Alerts": { icon: <FiCpu />, color: "#0D47A1", bg: "#E1F5FE" },
  Medicine: { icon: <FiCheckSquare />, color: "#009688", bg: "#E0F2F1" },
  Telemedicine: { icon: <FiVideo />, color: "#0288D1", bg: "#E0F7FA" },
};

const PRIORITY_MAP = {
  Critical: { color: "#D32F2F", bg: "#FFEBEE" },
  High: { color: "#E65100", bg: "#FFF3E0" },
  Medium: { color: "#0288D1", bg: "#E1F5FE" },
  Low: { color: "#546E7A", bg: "#ECEFF1" },
};

const groupNotificationsByDate = (items = []) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;
  const weekStart = todayStart - 7 * 86400000;

  const groups = {
    Today: [],
    Yesterday: [],
    "This Week": [],
    Older: [],
  };

  items.forEach((item) => {
    const t = item.createdAt ? new Date(item.createdAt).getTime() : now.getTime();
    if (t >= todayStart) {
      groups.Today.push(item);
    } else if (t >= yesterdayStart) {
      groups.Yesterday.push(item);
    } else if (t >= weekStart) {
      groups["This Week"].push(item);
    } else {
      groups.Older.push(item);
    }
  });

  return groups;
};

function NotificationsScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const [toast, setToast] = useState({ message: "", type: "info" });
  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Fetch Notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setHasError(false);
      let res;
      try {
        res = await axios.get(`${API_BASE_URL}/api/notifications/${workerId}`);
      } catch (e) {
        res = await axios.get(`${API_BASE_URL}/notifications/${workerId}`);
      }

      if (Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setHasError(true);
      showToast("Unable to load notifications.", "error");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [workerId]);

  useEffect(() => {
    fetchNotifications();

    const handleAutoRefresh = () => {
      fetchNotifications();
    };

    window.addEventListener("notification-created", handleAutoRefresh);
    window.addEventListener("patient-updated", handleAutoRefresh);
    window.addEventListener("maternal-updated", handleAutoRefresh);
    window.addEventListener("child-updated", handleAutoRefresh);
    window.addEventListener("vaccination-updated", handleAutoRefresh);
    window.addEventListener("telemedicine-updated", handleAutoRefresh);
    window.addEventListener("ai-prediction-completed", handleAutoRefresh);
    window.addEventListener("sync-completed", handleAutoRefresh);

    return () => {
      window.removeEventListener("notification-created", handleAutoRefresh);
      window.removeEventListener("patient-updated", handleAutoRefresh);
      window.removeEventListener("maternal-updated", handleAutoRefresh);
      window.removeEventListener("child-updated", handleAutoRefresh);
      window.removeEventListener("vaccination-updated", handleAutoRefresh);
      window.removeEventListener("telemedicine-updated", handleAutoRefresh);
      window.removeEventListener("ai-prediction-completed", handleAutoRefresh);
      window.removeEventListener("sync-completed", handleAutoRefresh);
    };
  }, [fetchNotifications]);

  // Handlers
  const handleMarkRead = async (id) => {
    try {
      try {
        await axios.put(`${API_BASE_URL}/api/notifications/${id}/read`);
      } catch (e) {
        await axios.put(`${API_BASE_URL}/notifications/${id}/read`);
      }
      showToast("Notification marked as read.", "success");
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      try {
        await axios.put(`${API_BASE_URL}/api/notifications/read-all/${workerId}`);
      } catch (e) {
        await axios.put(`${API_BASE_URL}/notifications/read-all/${workerId}`);
      }
      showToast("All notifications marked as read.", "success");
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNotif = async (id) => {
    try {
      try {
        await axios.delete(`${API_BASE_URL}/api/notifications/${id}`);
      } catch (e) {
        await axios.delete(`${API_BASE_URL}/notifications/${id}`);
      }
      showToast("Notification deleted.", "info");
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    try {
      try {
        await axios.delete(`${API_BASE_URL}/api/notifications/clear-all/${workerId}`);
      } catch (e) {
        await axios.delete(`${API_BASE_URL}/notifications/clear-all/${workerId}`);
      }
      showToast("All notifications cleared.", "info");
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter Logic
  const filteredNotifications = notifications.filter((item) => {
    const cat = (item.category || "").toLowerCase();
    const prio = (item.priority || "").toLowerCase();

    if (activeCategory === "unread" && item.read) return false;
    if (activeCategory === "read" && !item.read) return false;
    if (activeCategory === "critical" && prio !== "critical") return false;
    if (activeCategory === "high" && prio !== "high") return false;
    if (activeCategory === "medium" && prio !== "medium") return false;
    if (activeCategory === "success" && prio !== "success") return false;
    
    if (
      activeCategory !== "all" &&
      activeCategory !== "unread" &&
      activeCategory !== "read" &&
      activeCategory !== "critical" &&
      activeCategory !== "high" &&
      activeCategory !== "medium" &&
      activeCategory !== "success"
    ) {
      if (cat !== activeCategory.toLowerCase()) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const title = (item.title || "").toLowerCase();
      const message = (item.message || "").toLowerCase();
      const village = (item.village || "").toLowerCase();
      const patient = (item.patientName || "").toLowerCase();
      const pId = (item.patientId || "").toLowerCase();

      return (
        title.includes(q) ||
        message.includes(q) ||
        village.includes(q) ||
        patient.includes(q) ||
        pId.includes(q)
      );
    }

    return true;
  });

  // Group notifications by date
  const grouped = groupNotificationsByDate(filteredNotifications);
  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) {
    return (
      <AppLayout>
        <Loader text="Loading Healthcare Notification Feed..." />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      {/* Header Container */}
      <div style={styles.headerContainer} className="no-print">
        <div style={styles.titleGroup}>
          <div style={styles.iconBadge}>
            <FiBell style={{ fontSize: "26px", color: "#FFFFFF" }} />
          </div>
          <div>
            <div style={styles.badgeRow}>
              <span style={styles.nhmBadge}>ASHA HEALTH ALERTS</span>
              <span style={styles.countBadge}>{unreadCount} Unread Notifications</span>
            </div>
            <h1 style={styles.title}>Notification Center</h1>
            <p style={styles.subtitle}>
              Real-time clinical alerts, vaccination reminders, maternal follow-ups, and AI predictions.
            </p>
          </div>
        </div>

        <div style={styles.actionGroup}>
          <Button
            variant="outline"
            size="md"
            icon={<FiRefreshCw className={isRefreshing ? "spin-icon" : ""} />}
            onClick={fetchNotifications}
            disabled={isRefreshing}
          >
            Refresh
          </Button>

          <Button
            variant="outline"
            size="md"
            icon={<FiCheckSquare />}
            onClick={handleMarkAllRead}
            style={{ borderColor: "#1976D2", color: "#1976D2" }}
          >
            Mark All Read
          </Button>

          <Button
            variant="danger"
            size="md"
            icon={<FiTrash2 />}
            onClick={handleClearAll}
          >
            Clear All
          </Button>
        </div>
      </div>

      {/* Controls Bar */}
      <Card style={styles.controlsCard}>
        <div style={styles.controlsRow}>
          <div style={styles.searchBox}>
            <Input
              placeholder="Search by Patient Name, ID, Village, Type, or Module..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<FiSearch />}
            />
          </div>

          <div style={styles.pillsRow}>
            {[
              { id: "all", label: "All" },
              { id: "unread", label: "Unread" },
              { id: "read", label: "Read" },
              { id: "critical", label: "Critical" },
              { id: "high", label: "High" },
              { id: "medium", label: "Medium" },
              { id: "success", label: "Success" },
              { id: "patient", label: "Patient" },
              { id: "maternal", label: "Maternal" },
              { id: "child health", label: "Child" },
              { id: "vaccination", label: "Vaccination" },
              { id: "telemedicine", label: "Home Visits" },
              { id: "ai alerts", label: "AI Risk" },
              { id: "reports", label: "Reports" },
              { id: "offline sync", label: "Sync" },
            ].map((pill) => (
              <button
                key={pill.id}
                style={{
                  ...styles.pillBtn,
                  backgroundColor: activeCategory === pill.id ? "#1976D2" : "#ECEFF1",
                  color: activeCategory === pill.id ? "#FFFFFF" : "#37474F",
                }}
                onClick={() => setActiveCategory(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Error State */}
      {hasError && (
        <Card style={{ padding: "30px", textAlign: "center", marginBottom: "20px", border: "1px solid #FFCDD2" }}>
          <FiAlertTriangle style={{ fontSize: "36px", color: "#D32F2F", marginBottom: "10px" }} />
          <h3 style={{ color: "#C62828", fontSize: "16px", marginBottom: "6px" }}>Unable to load notifications.</h3>
          <p style={{ color: "#78909C", fontSize: "13px", marginBottom: "16px" }}>Please verify your backend connection and try again.</p>
          <Button variant="primary" onClick={fetchNotifications} icon={<FiRefreshCw />}>
            Retry
          </Button>
        </Card>
      )}

      {/* Notifications Feed Grouped by Date */}
      {!hasError && (
        <div style={styles.feedList}>
          {filteredNotifications.length === 0 ? (
            <Card style={styles.emptyCard}>
              <div style={styles.emptyContent}>
                <div style={styles.emptyBadge}>
                  <FiCheckCircle style={{ fontSize: "40px", color: "#4CAF50" }} />
                </div>
                <h3 style={styles.emptyTitle}>No new notifications.</h3>
                <p style={styles.emptySub}>No healthcare notifications found matching your search or filters.</p>
              </div>
            </Card>
          ) : (
            ["Today", "Yesterday", "This Week", "Older"].map((groupKey) => {
              const groupItems = grouped[groupKey] || [];
              if (groupItems.length === 0) return null;

              return (
                <div key={groupKey} style={{ marginBottom: "24px" }}>
                  <h3 style={{ fontSize: "14px", fontWeight: "700", color: "#546E7A", marginBottom: "12px", borderBottom: "1px solid #E2E8F0", paddingBottom: "6px" }}>
                    {groupKey} ({groupItems.length})
                  </h3>
                  {groupItems.map((item) => {
                    const catStyle = CATEGORY_MAP[item.category] || CATEGORY_MAP[item.module] || CATEGORY_MAP.Vaccination;
                    const prioStyle = PRIORITY_MAP[item.priority] || PRIORITY_MAP.Medium;

                    return (
                      <Card
                        key={item._id || item.id}
                        style={{
                          ...styles.notifCard,
                          backgroundColor: item.read ? "#FFFFFF" : "#F4F8FC",
                          borderLeft: `5px solid ${catStyle.color}`,
                          marginBottom: "12px"
                        }}
                      >
                        <div style={styles.cardHeaderRow}>
                          <div style={styles.categoryBadge}>
                            <span
                              style={{
                                ...styles.categoryIcon,
                                backgroundColor: catStyle.bg,
                                color: catStyle.color,
                              }}
                            >
                              {catStyle.icon}
                            </span>
                            <span style={{ ...styles.categoryName, color: catStyle.color }}>
                              {item.category || item.module || "Healthcare Alert"}
                            </span>
                          </div>

                          <div style={styles.cardMetaRight}>
                            <span
                              style={{
                                ...styles.prioBadge,
                                backgroundColor: prioStyle.bg,
                                color: prioStyle.color,
                              }}
                            >
                              {item.priority || "Medium"} Priority
                            </span>
                            {!item.read && <span style={styles.unreadDot} title="Unread Alert" />}
                          </div>
                        </div>

                        <h3 style={styles.cardTitle}>{item.title}</h3>
                        <p style={styles.cardMessage}>{item.message}</p>

                        <div style={styles.cardDetailsRow}>
                          {item.village && (
                            <span style={styles.detailTag}>
                              <FiMapPin style={{ marginRight: "3px" }} /> Village: {item.village}
                            </span>
                          )}
                          {item.patientName && item.patientName !== "N/A" && (
                            <span style={styles.detailTag}>
                              <FiUser style={{ marginRight: "3px" }} /> Patient: {item.patientName} {item.patientId ? `(${item.patientId})` : ""}
                            </span>
                          )}
                          <span style={styles.timestamp}>
                            <FiClock style={{ marginRight: "3px" }} />
                            {item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : "Just now"}
                          </span>
                        </div>

                        <div style={styles.cardFooter}>
                          <div style={styles.cardActions}>
                            {!item.read && (
                              <Button
                                variant="outline"
                                size="sm"
                                icon={<FiCheckCircle />}
                                onClick={() => handleMarkRead(item._id || item.id)}
                              >
                                Mark Read
                              </Button>
                            )}
                            <Button
                              variant="danger"
                              size="sm"
                              icon={<FiTrash2 />}
                              onClick={() => handleDeleteNotif(item._id || item.id)}
                            >
                              Delete
                            </Button>
                          </div>

                          {item.targetRoute && (
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<FiArrowRight />}
                              onClick={() => navigate(item.targetRoute)}
                            >
                              Open Module
                            </Button>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      )}
    </AppLayout>
  );
}

const styles = {
  headerContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
    padding: "20px 24px",
    borderRadius: "14px",
    boxShadow: "0 4px 18px rgba(0, 0, 0, 0.04)",
    border: "1px solid #ECEFF1",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconBadge: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 16px rgba(25, 118, 210, 0.3)",
  },
  badgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
  },
  nhmBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  countBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#D32F2F",
    backgroundColor: "#FFEBEE",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  title: {
    fontSize: "22px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  subtitle: {
    fontSize: "13px",
    color: "#78909C",
    margin: 0,
  },
  actionGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  controlsCard: {
    padding: "16px 20px",
    marginBottom: "24px",
  },
  controlsRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
  },
  searchBox: {
    width: "320px",
    maxWidth: "100%",
  },
  pillsRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  pillBtn: {
    border: "none",
    borderRadius: "14px",
    padding: "6px 14px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
  feedList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  notifCard: {
    padding: "20px",
  },
  cardHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  categoryBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  categoryIcon: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
  },
  categoryName: {
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "uppercase",
  },
  cardMetaRight: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  prioBadge: {
    fontSize: "11px",
    fontWeight: "800",
    padding: "3px 8px",
    borderRadius: "6px",
  },
  unreadDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: "#1976D2",
  },
  cardTitle: {
    margin: "0 0 6px 0",
    fontSize: "16px",
    fontWeight: "800",
    color: "#0D47A1",
  },
  cardMessage: {
    margin: "0 0 12px 0",
    fontSize: "14px",
    color: "#37474F",
    lineHeight: "1.4",
  },
  cardDetailsRow: {
    display: "flex",
    gap: "12px",
    marginBottom: "14px",
    flexWrap: "wrap",
  },
  detailTag: {
    fontSize: "11.5px",
    fontWeight: "600",
    color: "#546E7A",
    backgroundColor: "#ECEFF1",
    padding: "3px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
  },
  timestamp: {
    fontSize: "11.5px",
    fontWeight: "600",
    color: "#90A4AE",
    display: "inline-flex",
    alignItems: "center",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "12px",
    borderTop: "1px solid #ECEFF1",
  },
  cardActions: {
    display: "flex",
    gap: "8px",
  },
  emptyCard: {
    padding: "60px 20px",
  },
  emptyContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
  emptyBadge: {
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    backgroundColor: "#E8F5E9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
  },
  emptyTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#2E7D32",
    margin: "0 0 4px 0",
  },
  emptySub: {
    fontSize: "13px",
    color: "#78909C",
    margin: 0,
  },
};

export default NotificationsScreen;
